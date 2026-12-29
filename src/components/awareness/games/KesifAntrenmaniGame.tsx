"use client";

import { useMemo, useState } from "react";
import { GEOGRAPHY_META, type Geography } from "@/lib/awareness";
import { AppIcon } from "@/components/ui/AppIcon";
import {
  createSeededRng,
  loadMasteryState,
  recordQuestionOutcome,
  saveMasteryState,
  selectAdaptiveItems,
} from "@/lib/adaptiveDeckEngine";
import {
  scoreEstimateAnswer,
  TERRITORY_LABELS,
  VICDAN_CHRONOLOGY_BANK,
  VICDAN_ESTIMATE_BANK,
  VICDAN_FACT_CHECK_BANK,
  VICDAN_MCQ_BANK,
  type ChronologyItem,
  type FactCheckVerdict,
  type VicdanQuestion,
} from "@/lib/vicdanQuestionBank";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

type RegionFilter = "all" | Geography;

const KIND_BADGE: Record<VicdanQuestion["kind"], string> = {
  mcq: "Çoktan Seçmeli",
  chronology: "Kronoloji Diz",
  fact_check: "Kaynak Dedektifi",
  estimate: "🎯 Yaklaşık Tahmin",
};

const VERDICT_OPTIONS: Array<{ id: FactCheckVerdict; label: string; icon: string }> = [
  { id: "true", label: "Doğru", icon: "check" },
  { id: "false", label: "Yanlış", icon: "x" },
  { id: "unverified", label: "Kesin Veri Yok", icon: "help-circle" },
];

function buildMixedSession(region: RegionFilter, seed: number): Array<VicdanQuestion & { isReview?: boolean }> {
  const mastery = loadMasteryState();
  const byRegion = <T extends { geography: Geography }>(list: readonly T[]) =>
    region === "all" ? list : list.filter((q) => q.geography === region);

  const mcqs = selectAdaptiveItems(byRegion(VICDAN_MCQ_BANK), mastery, {
    count: 2,
    seed,
    balanceGeographies: region === "all",
  });
  const chrs = selectAdaptiveItems(byRegion(VICDAN_CHRONOLOGY_BANK), mastery, {
    count: 1,
    seed: seed ^ 0x1b23,
    balanceGeographies: false,
  });
  const fcs = selectAdaptiveItems(byRegion(VICDAN_FACT_CHECK_BANK), mastery, {
    count: 1,
    seed: seed ^ 0x4c91,
    balanceGeographies: false,
  });
  const ests = selectAdaptiveItems(byRegion(VICDAN_ESTIMATE_BANK), mastery, {
    count: 1,
    seed: seed ^ 0x7e55,
    balanceGeographies: false,
  });

  return [...mcqs, ...fcs, ...chrs, ...ests];
}

function shuffleChronoItems(items: ChronologyItem[], seed: number): ChronologyItem[] {
  const rng = createSeededRng(seed);
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // Eğer şans eseri doğru sırada geldiyse ilk iki elemanı değiştir
  if (copy.every((it, idx) => it.id === items[idx].id) && copy.length >= 2) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

export default function KesifAntrenmaniGame({
  onComplete,
}: {
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const [region, setRegion] = useState<RegionFilter>("all");
  const [seed, setSeed] = useState(() => Math.floor(100_000 + Math.random() * 899_999));
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Tur bazlı cevap durumları
  const [mcqChoice, setMcqChoice] = useState<number | null>(null);
  const [fcChoice, setFcChoice] = useState<FactCheckVerdict | null>(null);
  const [chronoOrder, setChronoOrder] = useState<string[]>([]);
  const [chronoLocked, setChronoLocked] = useState(false);
  const [estDraft, setEstDraft] = useState<number | null>(null);
  const [estSubmitted, setEstSubmitted] = useState<number | null>(null);

  const deck = useMemo(() => buildMixedSession(region, seed), [region, seed]);
  const current = deck[step];

  const shuffledChrono = useMemo(() => {
    if (!current || current.kind !== "chronology") return [];
    return shuffleChronoItems(current.items, seed + step * 97);
  }, [current, seed, step]);

  if (!current) return null;

  const currentEstValue =
    current.kind === "estimate"
      ? (estDraft ?? Math.round((current.minRange + current.maxRange) / 2))
      : 0;

  const resetTurnState = () => {
    setMcqChoice(null);
    setFcChoice(null);
    setChronoOrder([]);
    setChronoLocked(false);
    setEstDraft(null);
    setEstSubmitted(null);
  };

  const changeRegion = (next: RegionFilter) => {
    setRegion(next);
    setSeed(Math.floor(100_000 + Math.random() * 899_999));
    setStep(0);
    setScore(0);
    setCorrectCount(0);
    resetTurnState();
  };

  const settleOutcome = (isCorrect: boolean, gainedPts: number) => {
    saveMasteryState(recordQuestionOutcome(loadMasteryState(), current.id, isCorrect));
    if (isCorrect) setCorrectCount((c) => c + 1);
    setScore((s) => s + gainedPts);
  };

  const handleMcq = (idx: number) => {
    if (mcqChoice !== null || current.kind !== "mcq") return;
    setMcqChoice(idx);
    const ok = idx === current.correctIndex;
    settleOutcome(ok, ok ? 100 : 0);
  };

  const handleFactCheck = (verdict: FactCheckVerdict) => {
    if (fcChoice !== null || current.kind !== "fact_check") return;
    setFcChoice(verdict);
    const ok = verdict === current.verdict;
    settleOutcome(ok, ok ? 110 : 0);
  };

  const handleChronoTap = (id: string) => {
    if (chronoLocked || current.kind !== "chronology") return;
    if (chronoOrder.includes(id)) {
      setChronoOrder((prev) => prev.filter((item) => item !== id));
      return;
    }
    const next = [...chronoOrder, id];
    setChronoOrder(next);
    if (next.length === current.items.length) {
      setChronoLocked(true);
      const ok = current.items.every((item, idx) => item.id === next[idx]);
      settleOutcome(ok, ok ? 130 : 0);
    }
  };

  const handleEstimateSubmit = () => {
    if (estSubmitted !== null || current.kind !== "estimate") return;
    setEstSubmitted(currentEstValue);
    const scored = scoreEstimateAnswer(currentEstValue, current, 6000);
    settleOutcome(scored.isClose, scored.points);
  };

  const isAnswered =
    (current.kind === "mcq" && mcqChoice !== null) ||
    (current.kind === "fact_check" && fcChoice !== null) ||
    (current.kind === "chronology" && chronoLocked) ||
    (current.kind === "estimate" && estSubmitted !== null);

  const isCurrentCorrect =
    (current.kind === "mcq" && mcqChoice === current.correctIndex) ||
    (current.kind === "fact_check" && fcChoice === current.verdict) ||
    (current.kind === "chronology" &&
      chronoLocked &&
      current.items.every((item, idx) => item.id === chronoOrder[idx])) ||
    (current.kind === "estimate" &&
      estSubmitted !== null &&
      Math.abs(estSubmitted - current.correctValue) <= current.toleranceAbs);

  const handleNext = () => {
    if (step < deck.length - 1) {
      setStep((s) => s + 1);
      resetTurnState();
      return;
    }
    const xhEarned = 35 + correctCount * 10;
    onComplete({
      rpEarned: xhEarned,
      summary: `4 formatlı Karma Keşif Antrenmanı tamamlandı (${correctCount}/${deck.length} isabet · ${score} puan).`,
    });
  };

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
              className={`${styles.presetBtn} ${region === r.id ? styles.presetBtnActive : ""}`}
              onClick={() => changeRegion(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <span className={styles.hudPill}>
          Tur {step + 1}/{deck.length} · {score} Puan
        </span>
      </div>

      <div className={styles.hangmanMetaRow} style={{ justifyContent: "flex-start" }}>
        <span className={styles.hangmanTag}>
          {GEOGRAPHY_META[current.geography].name} · {TERRITORY_LABELS[current.territoryId]}
        </span>
        <span className={`${styles.hangmanTag} ${styles.hangmanTagGold}`}>
          {KIND_BADGE[current.kind]}
        </span>
        {current.isReview && (
          <span className={styles.hangmanTag}>↻ Pekiştirme</span>
        )}
      </div>

      <p className={styles.promptTitle}>{current.prompt}</p>

      {/* 1. MCQ */}
      {current.kind === "mcq" && (
        <div className={styles.duelOptions}>
          {current.options.map((opt, idx) => {
            const letter = (["A", "B", "C", "D"] as const)[idx];
            const isRight = isAnswered && idx === current.correctIndex;
            const isWrong = isAnswered && mcqChoice === idx && idx !== current.correctIndex;
            const cls = `${styles.duelOptBtn} ${isRight ? styles.choiceCorrect : ""} ${
              isWrong ? styles.choiceWrong : ""
            }`;
            return (
              <button
                key={letter}
                type="button"
                className={cls}
                disabled={isAnswered}
                onClick={() => handleMcq(idx)}
              >
                <span className={styles.duelOptKey}>{letter}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. KAYNAK DEDEKTİFİ (FACT-CHECK) */}
      {current.kind === "fact_check" && (
        <>
          <blockquote className={styles.factQuote}>“{current.statement}”</blockquote>
          <div className={styles.factVerdictGrid}>
            {VERDICT_OPTIONS.map((v) => {
              const isRight = isAnswered && v.id === current.verdict;
              const isWrong = isAnswered && fcChoice === v.id && v.id !== current.verdict;
              const cls = `${styles.factVerdictBtn} ${isRight ? styles.choiceCorrect : ""} ${
                isWrong ? styles.choiceWrong : ""
              }`;
              return (
                <button
                  key={v.id}
                  type="button"
                  className={cls}
                  disabled={isAnswered}
                  onClick={() => handleFactCheck(v.id)}
                >
                  <AppIcon name={v.icon} />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* 3. KRONOLOJİ SIRALAMA */}
      {current.kind === "chronology" && (
        <div className={styles.chronoList}>
          <small style={{ color: "var(--sah-muted, #5c6a78)" }}>
            En eski olaydan en yeni olaya doğru sırayla dokun (tekrar dokunarak geri alabilirsin):
          </small>
          {shuffledChrono.map((item) => {
            const pickIndex = chronoOrder.indexOf(item.id);
            const expectedIndex = current.items.findIndex((x) => x.id === item.id);
            const isRightSlot = chronoLocked && pickIndex === expectedIndex;
            const isWrongSlot = chronoLocked && pickIndex !== expectedIndex;
            const cls = `${styles.chronoBtn} ${pickIndex >= 0 ? styles.chronoPicked : ""} ${
              isRightSlot ? styles.choiceCorrect : ""
            } ${isWrongSlot ? styles.choiceWrong : ""}`;
            return (
              <button
                key={item.id}
                type="button"
                className={cls}
                disabled={chronoLocked}
                onClick={() => handleChronoTap(item.id)}
              >
                <span className={styles.duelOptKey}>
                  {pickIndex >= 0 ? pickIndex + 1 : "·"}
                </span>
                <span style={{ flex: 1, textAlign: "left" }}>{item.label}</span>
                {chronoLocked && <strong style={{ color: "#0f766e" }}>{item.year}</strong>}
              </button>
            );
          })}
        </div>
      )}

      {/* 4. YAKLAŞIK SAYISAL TAHMİN */}
      {current.kind === "estimate" && (
        <div className={styles.estimatePanel}>
          <div className={styles.estimateDisplay}>
            <strong>{currentEstValue.toLocaleString("tr-TR")}</strong>
            <span>{current.unit}</span>
          </div>
          <input
            type="range"
            min={current.minRange}
            max={current.maxRange}
            step={1}
            value={currentEstValue}
            disabled={isAnswered}
            aria-label="Sayısal tahmin kaydırıcısı"
            className={styles.estimateSlider}
            onChange={(e) => setEstDraft(Number(e.target.value))}
          />
          <div className={styles.estimateRangeLabels}>
            <span>{current.minRange}</span>
            <span>±{current.toleranceAbs} tolerans hedefi</span>
            <span>{current.maxRange}</span>
          </div>
          {!isAnswered && (
            <>
              <div className={styles.estimateStepRow}>
                {[-25, -5, -1, 1, 5, 25].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    className={styles.estimateStepBtn}
                    onClick={() =>
                      setEstDraft(
                        Math.max(
                          current.minRange,
                          Math.min(current.maxRange, currentEstValue + delta),
                        ),
                      )
                    }
                  >
                    {delta > 0 ? `+${delta}` : delta}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={handleEstimateSubmit}
                style={{ width: "100%", justifyContent: "center" }}
              >
                <AppIcon name="target-arrow" /> Tahmini Onayla ({currentEstValue} {current.unit})
              </button>
            </>
          )}
        </div>
      )}

      {isAnswered && (
        <div className={styles.feedbackBox} role="status">
          <strong>
            {current.kind === "estimate"
              ? `Gerçek değer: ${current.correctValue} ${current.unit} (Fark: ${Math.abs((estSubmitted ?? 0) - current.correctValue)})`
              : isCurrentCorrect
                ? "Doğru tespit!"
                : "Öğrenme notu:"}
          </strong>
          {current.explanation}
          <div>
            <a href={current.sourceUrl} target="_blank" rel="noopener noreferrer">
              {current.sourceName} <AppIcon name="external-link" />
            </a>
          </div>
        </div>
      )}

      {isAnswered && (
        <div className={styles.actionRow}>
          <button type="button" className={styles.primaryBtn} onClick={handleNext}>
            {step === deck.length - 1 ? "Antrenmanı Tamamla & XH Al" : "Sonraki Soru"}{" "}
            <AppIcon name="arrow-right" />
          </button>
        </div>
      )}
    </div>
  );
}
