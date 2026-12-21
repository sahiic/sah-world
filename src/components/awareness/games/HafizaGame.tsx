"use client";

import { useEffect, useState } from "react";
import { MEMORY_PAIRS } from "@/lib/vicdanYolu";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

type CardTile = {
  uid: string;
  pairKey: string;
  label: string;
};

function createDeck(): CardTile[] {
  const deck: CardTile[] = [];
  MEMORY_PAIRS.forEach((p) => {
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
  const [deck, setDeck] = useState<CardTile[]>(() => createDeck());
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (matched.length === MEMORY_PAIRS.length) {
      const timer = window.setTimeout(() => {
        const rpEarned = moves <= 10 ? 60 : 50;
        onComplete({
          rpEarned,
          summary: `6 hafıza çiftini ${moves} hamlede eşleştirdin.`,
          preferredCardId: "p-nakba",
        });
      }, 450);
      return () => window.clearTimeout(timer);
    }
  }, [matched.length, moves, onComplete]);

  const handleFlip = (tile: CardTile) => {
    if (locked || matched.includes(tile.pairKey) || flipped.includes(tile.uid)) return;
    const nextFlipped = [...flipped, tile.uid];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const first = deck.find((d) => d.uid === nextFlipped[0]);
      if (first && first.pairKey === tile.pairKey) {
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

  const reset = () => {
    setDeck(createDeck());
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setLocked(false);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.hud}>
        <span>
          Eşleşen: {matched.length} / {MEMORY_PAIRS.length}
        </span>
        <span className={styles.hudPill}>{moves} Hamle</span>
      </div>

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
        <button type="button" className={styles.secondaryBtn} onClick={reset}>
          Karıştır
        </button>
      </div>
    </div>
  );
}
