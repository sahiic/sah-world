"use client";

import { useMemo, useState } from "react";
import { BOYCOTT_GAME_POOL } from "@/lib/vicdanYolu";
import { AppIcon } from "@/components/ui/AppIcon";
import styles from "./Games.module.css";

export type MiniGameCompletePayload = {
  rpEarned: number;
  summary: string;
  preferredCardId?: string;
};

type Round = {
  askBoycott: boolean;
  left: { name: string; sub: string; isBoycott: boolean };
  right: { name: string; sub: string; isBoycott: boolean };
  reason: string;
  sourceUrl: string;
};

function buildRounds(): Round[] {
  const pool = [...BOYCOTT_GAME_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 5).map((item, idx) => {
    const flip = Math.random() > 0.5;
    const boykotOpt = { name: item.brandName, sub: item.parentCompany, isBoycott: true };
    const altOpt = { name: item.alternative, sub: "Önerilen alternatif", isBoycott: false };
    return {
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
  const rounds = useMemo(() => buildRounds(), []);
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
    if (isCorrectSide(side)) setScore((s) => s + 1);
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
      summary: `5 turdan ${finalScore} doğru ile Boykot Dedektifi tamamlandı.`,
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
