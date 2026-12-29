"use client";

import { useCallback, useEffect, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import {
  loadMasteryState,
  recordRecentIds,
  saveMasteryState,
} from "@/lib/adaptiveDeckEngine";
import {
  pickHangmanSeries,
  type HangmanEntry,
  type HangmanRegionFilter,
} from "@/lib/vicdanHangmanData";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

const TR_ROWS = [
  ["A", "B", "C", "Ç", "D", "E", "F", "G", "Ğ", "H"],
  ["I", "İ", "J", "K", "L", "M", "N", "O", "Ö", "P"],
  ["R", "S", "Ş", "T", "U", "Ü", "V", "Y", "Z"],
] as const;

const ALL_TR_LETTERS: string[] = TR_ROWS.flat();
const MAX_WRONG = 6;
const SERIES_LENGTH = 3;

const DIFF_LABEL: Record<HangmanEntry["difficulty"], string> = {
  kolay: "Kolay",
  orta: "Orta",
  zor: "Zor",
};

const REGION_LABEL: Record<HangmanEntry["region"], string> = {
  filistin: "Filistin",
  dogu_turkistan: "Doğu Türkistan",
  ortak: "Ortak Hafıza",
};

function normalizeTurkishKey(rawKey: string): string {
  if (rawKey === "i") return "İ";
  if (rawKey === "ı") return "I";
  return rawKey.toLocaleUpperCase("tr-TR");
}

export default function AdamAsmacaGame({
  onComplete,
}: {
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const [regionFilter, setRegionFilter] = useState<HangmanRegionFilter>("all");
  const [series, setSeries] = useState<HangmanEntry[]>(() =>
    pickHangmanSeries("all", SERIES_LENGTH, loadMasteryState().recentHangmanIds),
  );
  const [step, setStep] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [showExtraHint, setShowExtraHint] = useState(false);
  const [revealedUsed, setRevealedUsed] = useState(false);

  const [solvedCount, setSolvedCount] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);
  const [accumulatedRp, setAccumulatedRp] = useState(0);
  const [stepSettled, setStepSettled] = useState(false);

  const entry = series[step];
  const letters = entry ? Array.from(entry.word) : [];
  const wrongCount = guessed.filter((ch) => !letters.includes(ch)).length;
  const isWon = letters.length > 0 && letters.every((ch) => guessed.includes(ch));
  const isLost = wrongCount >= MAX_WRONG && !isWon;
  const roundEnded = isWon || isLost;

  const pickLetter = useCallback(
    (ch: string) => {
      if (roundEnded || guessed.includes(ch)) return;
      setGuessed((prev) => [...prev, ch]);
    },
    [guessed, roundEnded],
  );

  // Fiziksel Türkçe klavye (i -> İ, ı -> I tam uyumlu)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = normalizeTurkishKey(e.key);
      if (ALL_TR_LETTERS.includes(key)) pickLetter(key);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [pickLetter]);

  // Tur sonuçlandığında puanı 1 kez kaydet
  useEffect(() => {
    if (!roundEnded || stepSettled) return;
    setStepSettled(true);
    if (isWon && entry) {
      const m = loadMasteryState();
      saveMasteryState({
        ...m,
        recentHangmanIds: recordRecentIds(m.recentHangmanIds, [entry.id], 25),
      });
      const perfectBonus = wrongCount === 0 && !revealedUsed ? 15 : 0;
      const base = 18 + (wrongCount <= 2 ? 5 : 0) + perfectBonus - (revealedUsed ? 5 : 0);
      setSolvedCount((c) => c + 1);
      if (perfectBonus > 0) setPerfectCount((c) => c + 1);
      setAccumulatedRp((rp) => rp + Math.max(10, base));
    } else {
      setAccumulatedRp((rp) => rp + 5);
    }
  }, [entry, isWon, revealedUsed, roundEnded, stepSettled, wrongCount]);

  const handleRevealLetter = () => {
    if (revealedUsed || roundEnded) return;
    const unguessed = Array.from(new Set(letters.filter((ch) => !guessed.includes(ch))));
    if (unguessed.length === 0) return;
    const pick = unguessed[Math.floor(Math.random() * unguessed.length)];
    setRevealedUsed(true);
    setGuessed((prev) => [...prev, pick]);
  };

  const changeRegion = (next: HangmanRegionFilter) => {
    setRegionFilter(next);
    setSeries(pickHangmanSeries(next, SERIES_LENGTH, loadMasteryState().recentHangmanIds));
    setStep(0);
    setGuessed([]);
    setShowExtraHint(false);
    setRevealedUsed(false);
    setSolvedCount(0);
    setPerfectCount(0);
    setAccumulatedRp(0);
    setStepSettled(false);
  };

  const handleNextOrFinish = () => {
    if (step < series.length - 1) {
      setStep((s) => s + 1);
      setGuessed([]);
      setShowExtraHint(false);
      setRevealedUsed(false);
      setStepSettled(false);
      return;
    }

    const finalRp = Math.max(25, accumulatedRp);
    const perfectNote = perfectCount > 0 ? ` (${perfectCount} kusursuz dal bonusu!)` : "";
    onComplete({
      rpEarned: finalRp,
      summary: `3 kelimelik Zeytin Dalı serisinde ${solvedCount}/${series.length} kelimeyi açtın${perfectNote}.`,
      preferredCardId: entry?.cardId,
    });
  };

  if (!entry) return null;

  // 6 yapraklı Zeytin Dalı (her yanlış harfte 1 yaprak sonbahar tonuna dönüp süzülür)
  const leaves = [
    { cx: 58, cy: 56, rot: -34 },
    { cx: 88, cy: 38, rot: -18 },
    { cx: 120, cy: 28, rot: -4 },
    { cx: 78, cy: 70, rot: 26 },
    { cx: 112, cy: 58, rot: 34 },
    { cx: 148, cy: 40, rot: 14 },
  ];

  return (
    <div className={styles.wrap}>
      <div className={styles.hangmanTopBar}>
        <div className={styles.presetRow}>
          {(
            [
              { id: "all", label: "Tümü" },
              { id: "filistin", label: "Filistin" },
              { id: "dogu_turkistan", label: "Doğu Türkistan" },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              className={`${styles.presetBtn} ${regionFilter === r.id ? styles.presetBtnActive : ""}`}
              onClick={() => changeRegion(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <span className={styles.hudPill}>
          Kelime {step + 1}/{series.length} · Yaprak {Math.max(0, MAX_WRONG - wrongCount)}/{MAX_WRONG}
        </span>
      </div>

      <div className={styles.oliveWrap}>
        <svg width="216" height="96" viewBox="0 0 216 96" aria-label="6 yapraklı zeytin dalı">
          <path
            d="M22 76 Q96 52 178 24"
            fill="none"
            stroke="#8b6f3d"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="102" cy="54" r="3.5" fill="#14532d" opacity="0.8" />
          <circle cx="136" cy="40" r="3.5" fill="#14532d" opacity="0.8" />
          {leaves.map((lf, idx) => {
            const faded = idx < wrongCount;
            return (
              <g
                key={idx}
                className={`${styles.oliveLeafGroup} ${faded ? styles.oliveLeafFaded : ""}`}
              >
                <ellipse
                  cx={lf.cx}
                  cy={lf.cy}
                  rx="14"
                  ry="6.5"
                  transform={`rotate(${lf.rot} ${lf.cx} ${lf.cy})`}
                  fill={faded ? "#b48a34" : "#0d9488"}
                />
                <line
                  x1={lf.cx - 8}
                  y1={lf.cy}
                  x2={lf.cx + 8}
                  y2={lf.cy}
                  transform={`rotate(${lf.rot} ${lf.cx} ${lf.cy})`}
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth="1"
                />
              </g>
            );
          })}
        </svg>

        <div className={styles.hangmanMetaRow}>
          <span className={styles.hangmanTag}>{REGION_LABEL[entry.region]}</span>
          <span className={styles.hangmanTag}>{entry.category}</span>
          <span className={`${styles.hangmanTag} ${styles.hangmanTagGold}`}>
            {DIFF_LABEL[entry.difficulty]}
          </span>
        </div>

        <div className={styles.hintBanner}>
          <strong>İpucu:</strong> {entry.hint}
          {showExtraHint && (
            <div style={{ marginTop: "6px", color: "#0f766e", fontWeight: 600 }}>
              <strong>Ek İpucu:</strong> {entry.extraHint}
            </div>
          )}
        </div>

        {!roundEnded && (
          <div className={styles.hangmanHelpers}>
            <button
              type="button"
              className={styles.helperBtn}
              disabled={showExtraHint}
              onClick={() => setShowExtraHint(true)}
            >
              <AppIcon name="bulb" /> {showExtraHint ? "Ek İpucu Açık" : "Ek İpucu"}
            </button>
            <button
              type="button"
              className={styles.helperBtn}
              disabled={revealedUsed}
              onClick={handleRevealLetter}
            >
              <AppIcon name="sparkles" /> {revealedUsed ? "Harf Kullanıldı" : "1 Harf Aç (-5 XH)"}
            </button>
          </div>
        )}

        <div className={styles.wordSlots} aria-label="Tahmin edilen kelime">
          {letters.map((ch, idx) => (
            <span key={idx} className={styles.letterSlot}>
              {guessed.includes(ch) || isLost ? ch : ""}
            </span>
          ))}
        </div>

        {roundEnded && (
          <div className={styles.feedbackBox} style={{ width: "100%" }} role="status">
            <strong>
              {isWon
                ? wrongCount === 0 && !revealedUsed
                  ? `Kusursuz Dal! “${entry.word}” (+15 Bonus XH)`
                  : `Tebrikler! “${entry.word}”`
                : `Doğru kelime: ${entry.word}`}
            </strong>
            {entry.fact}
          </div>
        )}

        <div className={styles.trKeyRows} aria-label="Türkçe klavye">
          {TR_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className={styles.trKeyRow}>
              {row.map((ch) => {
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
                    disabled={used || roundEnded}
                    onClick={() => pickLetter(ch)}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {roundEnded && (
        <div className={styles.actionRow}>
          <button type="button" className={styles.primaryBtn} onClick={handleNextOrFinish}>
            {step < series.length - 1 ? "Sonraki Kelime" : "Seriyi Bitir & XH Al"}{" "}
            <AppIcon name="arrow-right" />
          </button>
        </div>
      )}
    </div>
  );
}
