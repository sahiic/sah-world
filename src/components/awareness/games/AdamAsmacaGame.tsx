"use client";

import { useCallback, useEffect, useState } from "react";
import { HANGMAN_WORDS } from "@/lib/vicdanYolu";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

const TR_ALPHABET = [
  "A", "B", "C", "Ç", "D", "E", "F", "G", "Ğ", "H",
  "I", "İ", "J", "K", "L", "M", "N", "O", "Ö", "P",
  "R", "S", "Ş", "T", "U", "Ü", "V", "Y", "Z",
];
const MAX_WRONG = 6;

export default function AdamAsmacaGame({
  onComplete,
}: {
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const [wordIdx, setWordIdx] = useState(() => Math.floor(Math.random() * HANGMAN_WORDS.length));
  const [guessed, setGuessed] = useState<string[]>([]);

  const entry = HANGMAN_WORDS[wordIdx];
  const letters = Array.from(entry.word);
  const wrongCount = guessed.filter((ch) => !letters.includes(ch)).length;
  const isWon = letters.every((ch) => guessed.includes(ch));
  const isLost = wrongCount >= MAX_WRONG && !isWon;

  const pickLetter = useCallback(
    (ch: string) => {
      if (isWon || isLost || guessed.includes(ch)) return;
      setGuessed((prev) => [...prev, ch]);
    },
    [guessed, isLost, isWon],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const upper = e.key.toLocaleUpperCase("tr-TR");
      if (TR_ALPHABET.includes(upper)) pickLetter(upper);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickLetter]);

  useEffect(() => {
    if (!isWon) return;
    const timer = window.setTimeout(() => {
      onComplete({
        rpEarned: Math.max(30, 50 - wrongCount * 3),
        summary: `“${entry.word}” kavramını ${MAX_WRONG - wrongCount} yaprak koruyarak açtın.`,
        preferredCardId: entry.cardId,
      });
    }, 550);
    return () => window.clearTimeout(timer);
  }, [entry.cardId, entry.word, isWon, onComplete, wrongCount]);

  const nextWord = () => {
    setWordIdx((i) => (i + 1) % HANGMAN_WORDS.length);
    setGuessed([]);
  };

  // 6 yapraklı Zeytin Dalı SVG (darağacı yerine konuya uygun sembol)
  const leaves = [
    { cx: 66, cy: 52, rot: -35 },
    { cx: 92, cy: 36, rot: -15 },
    { cx: 120, cy: 28, rot: 12 },
    { cx: 80, cy: 68, rot: 25 },
    { cx: 112, cy: 58, rot: 35 },
    { cx: 142, cy: 40, rot: -5 },
  ];

  return (
    <div className={styles.wrap}>
      <div className={styles.hud}>
        <span>Kalan Yaprak: {Math.max(0, MAX_WRONG - wrongCount)} / {MAX_WRONG}</span>
        <span className={styles.hudPill}>{letters.length} Harf</span>
      </div>

      <div className={styles.oliveWrap}>
        <svg width="200" height="88" viewBox="0 0 200 88" aria-label="6 yapraklı zeytin dalı">
          <path
            d="M28 72 Q96 52 166 26"
            fill="none"
            stroke="#8b6f3d"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {leaves.map((lf, idx) => {
            const faded = idx < wrongCount;
            return (
              <ellipse
                key={idx}
                cx={lf.cx}
                cy={lf.cy}
                rx="13"
                ry="6"
                transform={`rotate(${lf.rot} ${lf.cx} ${lf.cy})`}
                fill={faded ? "#94a3b8" : "#0d9488"}
                opacity={faded ? 0.25 : 0.95}
              />
            );
          })}
        </svg>

        <div className={styles.hintBanner}>
          <strong>İpucu:</strong> {entry.hint}
        </div>

        <div className={styles.wordSlots} aria-label="Tahmin edilen kelime">
          {letters.map((ch, idx) => (
            <span key={idx} className={styles.letterSlot}>
              {guessed.includes(ch) || isLost ? ch : ""}
            </span>
          ))}
        </div>

        {isLost && (
          <div className={styles.feedbackBox} style={{ width: "100%" }}>
            <strong>Kelime: {entry.word}</strong>
            Tüm yapraklar soldu — yeni bir kelimeyle tekrar deneyebilirsin.
          </div>
        )}

        <div className={styles.keyboard}>
          {TR_ALPHABET.map((ch) => {
            const used = guessed.includes(ch);
            const hit = used && letters.includes(ch);
            const cls = hit
              ? `${styles.keyBtn} ${styles.keyHit}`
              : used
                ? `${styles.keyBtn} ${styles.keyMiss}`
                : styles.keyBtn;
            return (
              <button
                key={ch}
                type="button"
                className={cls}
                disabled={used || isWon || isLost}
                onClick={() => pickLetter(ch)}
              >
                {ch}
              </button>
            );
          })}
        </div>
      </div>

      {isLost && (
        <div className={styles.actionRow}>
          <button type="button" className={styles.primaryBtn} onClick={nextWord}>
            Yeni Kelime
          </button>
        </div>
      )}
    </div>
  );
}
