"use client";

import { useEffect, useState } from "react";
import {
  loadMasteryState,
  recordRecentIds,
  saveMasteryState,
} from "@/lib/adaptiveDeckEngine";
import {
  MEMORY_PAIR_BANK,
  type MemoryPairItem,
  type MemoryTheme,
} from "@/lib/vicdanMemoryData";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

type CardTile = {
  uid: string;
  pairKey: string;
  label: string;
};

const PAIRS_PER_GAME = 6;

function pickFreshPairs(theme: MemoryTheme): MemoryPairItem[] {
  const mastery = loadMasteryState();
  const recentSet = new Set(mastery.recentMemoryKeys);
  const filtered =
    theme === "all"
      ? MEMORY_PAIR_BANK
      : MEMORY_PAIR_BANK.filter((p) => p.geography === theme);

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const fresh = shuffle(filtered.filter((p) => !recentSet.has(p.key)));
  const fallback = shuffle(filtered.filter((p) => recentSet.has(p.key)));
  const candidates = [...fresh, ...fallback];

  if (theme !== "all") return candidates.slice(0, PAIRS_PER_GAME);

  // Karma modda 3 Filistin + 3 Doğu Türkistan dengesi
  const ps = candidates.filter((p) => p.geography === "filistin").slice(0, 3);
  const dt = candidates.filter((p) => p.geography === "dogu_turkistan").slice(0, 3);
  const merged = [...ps, ...dt];
  for (const item of candidates) {
    if (merged.length >= PAIRS_PER_GAME) break;
    if (!merged.some((m) => m.key === item.key)) merged.push(item);
  }
  return merged.slice(0, PAIRS_PER_GAME);
}

function createDeckFromPairs(pairs: MemoryPairItem[]): CardTile[] {
  const deck: CardTile[] = [];
  pairs.forEach((p) => {
    deck.push({ uid: `${p.key}-a`, pairKey: p.key, label: p.a });
    deck.push({ uid: `${p.key}-b`, pairKey: p.key, label: p.b });
  });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export default function HafizaGame({
  onComplete,
}: {
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const [theme, setTheme] = useState<MemoryTheme>("all");
  const [pairs, setPairs] = useState<MemoryPairItem[]>(() => pickFreshPairs("all"));
  const [deck, setDeck] = useState<CardTile[]>(() => createDeckFromPairs(pairs));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [lastFact, setLastFact] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (matched.length === pairs.length && pairs.length > 0) {
      const m = loadMasteryState();
      saveMasteryState({
        ...m,
        recentMemoryKeys: recordRecentIds(
          m.recentMemoryKeys,
          pairs.map((p) => p.key),
          24,
        ),
      });
      const timer = window.setTimeout(() => {
        const rpEarned = moves <= 10 ? 60 : 50;
        onComplete({
          rpEarned,
          summary: `${pairs.length} taze hafıza çiftini ${moves} hamlede eşleştirdin (48 çiftlik havuzdan).`,
          preferredCardId: theme === "dogu_turkistan" ? "e-history" : "p-nakba",
        });
      }, 450);
      return () => window.clearTimeout(timer);
    }
  }, [matched.length, moves, onComplete, pairs, theme]);

  const startFresh = (nextTheme: MemoryTheme) => {
    const nextPairs = pickFreshPairs(nextTheme);
    setTheme(nextTheme);
    setPairs(nextPairs);
    setDeck(createDeckFromPairs(nextPairs));
    setFlipped([]);
    setMatched([]);
    setLastFact(null);
    setMoves(0);
    setLocked(false);
  };

  const handleFlip = (tile: CardTile) => {
    if (locked || matched.includes(tile.pairKey) || flipped.includes(tile.uid)) return;
    const nextFlipped = [...flipped, tile.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const first = deck.find((d) => d.uid === nextFlipped[0]);
      if (first && first.pairKey === tile.pairKey) {
        const pairObj = pairs.find((p) => p.key === tile.pairKey);
        if (pairObj) setLastFact(`${pairObj.a} ↔ ${pairObj.b}: ${pairObj.fact}`);
        setMatched((prev) => [...prev, tile.pairKey]);
        setFlipped([]);
        setLocked(false);
      } else {
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.hangmanTopBar}>
        <div className={styles.presetRow}>
          {(
            [
              { id: "all", label: "Karma" },
              { id: "filistin", label: "Filistin" },
              { id: "dogu_turkistan", label: "Doğu Türkistan" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`${styles.presetBtn} ${theme === opt.id ? styles.presetBtnActive : ""}`}
              onClick={() => startFresh(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <span className={styles.hudPill}>
          {matched.length}/{pairs.length} · {moves} Hamle
        </span>
      </div>

      {lastFact && (
        <div className={styles.feedbackBox} role="status" style={{ padding: "9px 12px" }}>
          <strong>Eşleşti!</strong> {lastFact}
        </div>
      )}

      <div className={styles.memoryGrid}>
        {deck.map((tile) => {
          const isMatched = matched.includes(tile.pairKey);
          const isOpen = isMatched || flipped.includes(tile.uid);
          const cls = isMatched
            ? `${styles.memTile} ${styles.memTileMatched}`
            : isOpen
              ? `${styles.memTile} ${styles.memTileOpen}`
              : styles.memTile;

          return (
            <button
              key={tile.uid}
              type="button"
              className={cls}
              onClick={() => handleFlip(tile)}
              aria-label={isOpen ? tile.label : "Kapalı hafıza kartı"}
            >
              {isOpen ? tile.label : "✦"}
            </button>
          );
        })}
      </div>

      <div className={styles.actionRow}>
        <button type="button" className={styles.secondaryBtn} onClick={() => startFresh(theme)}>
          Yeni 6 Çift Çek (48’lik Havuz)
        </button>
      </div>
    </div>
  );
}
