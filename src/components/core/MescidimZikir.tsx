"use client";

import { useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { useJourneyStore } from "@/store/useJourneyStore";
import styles from "./MescidimModern.module.css";

type ZikirPreset = {
  id: string;
  label: string;
  arabic: string;
  meaning: string;
};

const ZIKIR_PRESETS: ZikirPreset[] = [
  {
    id: "subhanallah",
    label: "Sübhanallah",
    arabic: "سُبْحَانَ اللّٰهِ",
    meaning: "Allah bütün eksikliklerden uzaktır.",
  },
  {
    id: "elhamdulillah",
    label: "Elhamdülillah",
    arabic: "اَلْحَمْدُ لِلّٰهِ",
    meaning: "Bütün hamd ve şükür Allah’a mahsustur.",
  },
  {
    id: "allahu-ekber",
    label: "Allahu Ekber",
    arabic: "اَللّٰهُ اَكْبَرُ",
    meaning: "Allah en büyüktür.",
  },
  {
    id: "istigfar",
    label: "Estağfirullah",
    arabic: "أَسْتَغْفِرُ اللّٰهَ",
    meaning: "Allah’tan bağışlanma dilerim.",
  },
  {
    id: "salavat",
    label: "Salavat",
    arabic: "اللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ",
    meaning: "Allah’ım, Efendimiz Muhammed’e salât eyle.",
  },
];

type TargetMode = 33 | 99 | 0;

export default function MescidimZikir({
  reward,
}: {
  reward: (amount: number, label: string, sourceType: string, sourceId: string) => void;
}) {
  const journey = useJourneyStore();
  const [presetId, setPresetId] = useState<string>(ZIKIR_PRESETS[0].id);
  const [target, setTarget] = useState<TargetMode>(33);
  const [roundNotice, setRoundNotice] = useState("");

  const activePreset =
    ZIKIR_PRESETS.find((item) => item.id === presetId) ?? ZIKIR_PRESETS[0];

  const count = journey.currentTespih;
  const total = journey.totalZikir;
  const progress =
    target > 0 ? Math.min(1, count / target) : Math.min(1, (count % 33) / 33);
  const radius = 98;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const handleTap = () => {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(12);
    }
    journey.incrementTespih();
    const next = count + 1;
    if (target > 0 && next >= target) {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate([20, 40, 30]);
      }
      journey.resetTespih();
      const id = crypto.randomUUID();
      reward(30, `${target} ${activePreset.label} tamamlandı`, "mescidim", id);
      setRoundNotice(`${target} ${activePreset.label} tamamlandı · +30 XH`);
      window.setTimeout(() => setRoundNotice(""), 3200);
    }
  };

  return (
    <section className={styles.zikirShell} aria-label="Odaklanmış zikir alanı">
      <div className={styles.phraseRow} role="radiogroup" aria-label="Zikir seçimi">
        {ZIKIR_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            role="radio"
            aria-checked={preset.id === presetId}
            className={`${styles.phraseChip} ${
              preset.id === presetId ? styles.phraseChipActive : ""
            }`}
            onClick={() => setPresetId(preset.id)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className={styles.zikirPhraseDisplay}>
        <span className={styles.zikirArabic} lang="ar" dir="rtl">
          {activePreset.arabic}
        </span>
        <p className={styles.zikirMeaning}>{activePreset.meaning}</p>
      </div>

      <div className={styles.pillToggleGroup} role="group" aria-label="Hedef sayısı">
        {([33, 99, 0] as TargetMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            className={`${styles.pillToggle} ${
              target === mode ? styles.pillToggleActive : ""
            }`}
            onClick={() => setTarget(mode)}
          >
            {mode === 0 ? "Serbest" : `${mode} hedef`}
          </button>
        ))}
      </div>

      <button
        type="button"
        className={styles.zikirRingBtn}
        onClick={handleTap}
        aria-label={`${activePreset.label} sayacını artır, şu an ${count}`}
      >
        <svg className={styles.zikirRingSvg} viewBox="0 0 220 220" aria-hidden="true">
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="8"
          />
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke="#34d399"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 180ms ease" }}
          />
        </svg>
        <span className={styles.zikirRingCenter}>
          <strong className={styles.zikirCount}>{count}</strong>
          <span className={styles.zikirTargetLabel}>
            {target > 0 ? `/ ${target}` : "serbest"}
          </span>
          <span className={styles.zikirTapHint}>Dokun ve nefeslen</span>
        </span>
      </button>

      {roundNotice && (
        <div className={styles.noticeBar} role="status">
          <AppIcon name="check" /> {roundNotice}
        </div>
      )}

      <div className={styles.zikirFooter}>
        <span className={styles.zikirTotal}>
          Toplam zikir: <strong>{total.toLocaleString("tr-TR")}</strong>
        </span>
        <button
          type="button"
          className={styles.ghostBtn}
          onClick={() => journey.resetTespih()}
        >
          <AppIcon name="refresh" /> Sayacı sıfırla
        </button>
      </div>

      <p className={styles.zikirQuote}>
        “Amellerin en sevimlisi, az da olsa devamlı olanıdır.”
      </p>
    </section>
  );
}
