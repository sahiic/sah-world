"use client";

import { useMemo, useState } from "react";
import {
  loadMasteryState,
  recordBoycottOutcome,
  saveMasteryState,
} from "@/lib/adaptiveDeckEngine";
import { BOYCOTT_GAME_POOL } from "@/lib/vicdanYolu";
import { AppIcon } from "@/components/ui/AppIcon";
import styles from "./Games.module.css";

export type MiniGameCompletePayload = {
  rpEarned: number;
  summary: string;
  preferredCardId?: string;
};

type Round = {
  brandId: string;
  isReview: boolean;
  askBoycott: boolean;
  left: { name: string; sub: string; isBoycott: boolean };
  right: { name: string; sub: string; isBoycott: boolean };
  reason: string;
  sourceUrl: string;
};

function buildAdaptiveBoycottRounds(): Round[] {
  const mastery = loadMasteryState();
  const missedSet = new Set(mastery.missedBoycottIds);
  const recentSet = new Set(mastery.recentBoycottIds);

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  // Öncelik: 1) Daha önce yanlış bilinenler (en fazla 2), 2) Son turlarda görülmemiş taze markalar, 3) Kalan havuz
  const missed = shuffle(BOYCOTT_GAME_POOL.filter((item) => missedSet.has(item.id))).slice(0, 2);
  const missedIds = new Set(missed.map((m) => m.id));
  const fresh = shuffle(
    BOYCOTT_GAME_POOL.filter((item) => !missedIds.has(item.id) && !recentSet.has(item.id)),
  );
  const fallback = shuffle(
    BOYCOTT_GAME_POOL.filter((item) => !missedIds.has(item.id) && recentSet.has(item.id)),
  );

  const selected = [...missed, ...fresh, ...fallback].slice(0, 5);

  return selected.map((item, idx) => {
    const flip = Math.random() > 0.5;
    const boykotOpt = { name: item.brandName, sub: item.parentCompany, isBoycott: true };
    const altOpt = { name: item.alternative, sub: "Önerilen alternatif", isBoycott: false };
    return {
      brandId: item.id,
      isReview: missedSet.has(item.id),
      askBoycott: idx % 2 === 0,
      left: flip ? boykotOpt : altOpt,
      right: flip ? altOpt : boykotOpt,
      reason: item.reason,
      sourceUrl: item.sourceUrl,
    };
  });
}

export default function BoykotSecGame({
  onComplete,
}: {
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const rounds = useMemo(() => buildAdaptiveBoycottRounds(), []);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<"left" | "right" | null>(null);
  const [score, setScore] = useState(0);

  const current = rounds[step];
  if (!current) return null;

  const isCorrectSide = (side: "left" | "right") => {
    const opt = side === "left" ? current.left : current.right;
    return current.askBoycott ? opt.isBoycott : !opt.isBoycott;
  };

  const handlePick = (side: "left" | "right") => {
    if (picked) return;
    setPicked(side);
    const ok = isCorrectSide(side);
    if (ok) setScore((s) => s + 1);
    saveMasteryState(recordBoycottOutcome(loadMasteryState(), current.brandId, ok));
  };

  const handleNext = () => {
    if (step < rounds.length - 1) {
      setStep((s) => s + 1);
      setPicked(null);
      return;
    }
    const finalScore = score;
    const rpEarned = 20 + finalScore * 5;
    onComplete({
      rpEarned,
      summary: `5 turdan ${finalScore} doğru ile Boykot Dedektifi tamamlandı (yanlışlar akıllı tekrara eklendi).`,
      preferredCardId: "p-gaza",
    });
  };

  const sideClass = (side: "left" | "right") => {
    if (!picked) return styles.choiceCard;
    if (isCorrectSide(side)) return `${styles.choiceCard} ${styles.choiceCorrect}`;
    if (picked === side) return `${styles.choiceCard} ${styles.choiceWrong}`;
    return styles.choiceCard;
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.hud}>
        <span>
          Tur {step + 1} / {rounds.length}
          {current.isReview ? " · ↻ Pekiştirme" : ""}
        </span>
        <span className={styles.hudPill}>{score} Doğru</span>
      </div>

      <p className={styles.promptTitle}>
        {current.askBoycott
          ? "Rafta hangisi boykot listesinde yer alıyor?"
          : "Hangisi etik alternatif olarak öneriliyor?"}
      </p>

      <div className={styles.choiceGrid}>
        <button
          type="button"
          className={sideClass("left")}
          disabled={Boolean(picked)}
          onClick={() => handlePick("left")}
        >
          <strong>{current.left.name}</strong>
          <small>{picked ? current.left.sub : "Seçmek için dokun"}</small>
        </button>

        <button
          type="button"
          className={sideClass("right")}
          disabled={Boolean(picked)}
          onClick={() => handlePick("right")}
        >
          <strong>{current.right.name}</strong>
          <small>{picked ? current.right.sub : "Seçmek için dokun"}</small>
        </button>
      </div>

      {picked && (
        <div className={styles.feedbackBox} role="status">
          <strong>{isCorrectSide(picked) ? "Doğru tespit!" : "Bilgi notu:"}</strong>
          {current.reason}
          <div>
            <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer">
              Boykot Dedektifi kaydını gör <AppIcon name="external-link" />
            </a>
          </div>
        </div>
      )}

      {picked ? (
        <div className={styles.actionRow}>
          <button type="button" className={styles.primaryBtn} onClick={handleNext}>
            {step === rounds.length - 1 ? "Sonucu Gör" : "Sonraki Tur"}{" "}
            <AppIcon name="arrow-right" />
          </button>
        </div>
      ) : (
        <p style={{ margin: "6px 0 0", fontSize: 12.5, opacity: 0.72, textAlign: "center" }}>
          Devam etmek için iki karttan birini seç.
        </p>
      )}
    </div>
  );
}
