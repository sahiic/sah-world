"use client";

import Image from "next/image";
import { Check, Leaf, Mountain } from "lucide-react";
import { FOCUS_BACKGROUNDS, getFocusBackground } from "@/lib/focusBackgrounds";
import styles from "./focusStudio.module.css";

export function FocusBackdrop({ backgroundId }: { backgroundId: string }) {
  const scene = getFocusBackground(backgroundId);
  return (
    <div className={`${styles.backdrop} ${!scene.image ? styles.plain : ""}`} aria-hidden="true" data-scene={scene.id}>
      {scene.image && <Image key={scene.id} className={styles.landscape} src={scene.image} alt="" fill sizes="100vw" priority unoptimized />}
      <div className={styles.shade} />
    </div>
  );
}

export function FocusStudioIntro({ active }: { active: boolean }) {
  return (
    <header className={styles.intro} data-session-active={active || undefined}>
      <span><Leaf aria-hidden="true" /> SAHİ</span>
      <h1>Öyleyse, bir işi bitirince diğerine koyul.</h1>
      <p>Dua ve niyazla yalnızca Rabbine yönelip yalvar...</p>
    </header>
  );
}

export function FocusScenePicker({ backgroundId, onSelect, compact = false }: {
  backgroundId: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const selected = getFocusBackground(backgroundId);
  return (
    <div className={compact ? styles.sceneStrip : styles.scenePicker}>
      {compact && <p className={styles.sceneCaption}><Mountain aria-hidden="true" /> MANZARANI SEÇ <small>{selected.label}</small></p>}
      <div className={styles.sceneOptions} role="group" aria-label="Odak manzaraları">
        {FOCUS_BACKGROUNDS.map((scene) => (
          <button key={scene.id} type="button" className={`${styles.sceneOption} ${scene.id === selected.id ? styles.sceneSelected : ""}`} aria-label={`${scene.label} arka planı`} aria-pressed={scene.id === selected.id} onClick={() => onSelect(scene.id)}>
            <span className={styles.scenePreview}>
              {scene.image ? <Image src={scene.image} alt="" fill sizes={compact ? "160px" : "320px"} unoptimized /> : <span className={styles.plainPreview}>◐</span>}
            </span>
            <span className={styles.sceneText}><strong>{scene.label}</strong>{!compact && <small>{scene.description}</small>}</span>
            {scene.id === selected.id && <Check className={styles.sceneCheck} aria-hidden="true" />}
          </button>
        ))}
      </div>
      {!compact && <details className={styles.credits}><summary>Fotoğraf kaynakları ve lisanslar</summary>{FOCUS_BACKGROUNDS.filter(scene=>scene.credit).map(scene=><p key={scene.id}>{scene.label}: <a href={scene.credit!.source} target="_blank" rel="noreferrer">{scene.credit!.author}</a> · <a href={scene.credit!.licenseUrl} target="_blank" rel="noreferrer">{scene.credit!.license}</a> · Boyutlandırıldı, WebP’ye dönüştürüldü. Arayüzde koyu katman uygulanır.</p>)}</details>}
    </div>
  );
}

export type PrayerFocusPreset = {
  minutes: number;
  prayerName: string;
  toLabel: string;
  clockTime: string;
  city: string;
  inRange: boolean;
};

export function FocusPresets({
  minutes,
  isStopwatch = false,
  disabled,
  prayerPreset,
  onSelect,
  onSelectStopwatch,
}: {
  minutes: number | null;
  isStopwatch?: boolean;
  disabled: boolean;
  prayerPreset?: PrayerFocusPreset | null;
  onSelect: (minutes: number) => void;
  onSelectStopwatch?: () => void;
}) {
  const standardPresets = [
    { minutes: 25, label: "Kısa odak" },
    { minutes: 50, label: "Derin ders" },
    { minutes: 90, label: "Uzun akış" },
  ];
  const isPrayerSelected =
    Boolean(prayerPreset?.inRange) &&
    !isStopwatch &&
    minutes === prayerPreset?.minutes &&
    !standardPresets.some((p) => p.minutes === minutes);

  return (
    <div className={styles.presetsStack}>
      <div className={styles.presets} role="group" aria-label="Hızlı odak süreleri">
        {standardPresets.map((preset) => (
          <button
            key={preset.minutes}
            type="button"
            className={!isStopwatch && minutes === preset.minutes ? styles.presetSelected : ""}
            disabled={disabled}
            aria-pressed={!isStopwatch && minutes === preset.minutes}
            onClick={() => onSelect(preset.minutes)}
          >
            <strong>{preset.minutes} dk</strong>
            <small>{preset.label}</small>
          </button>
        ))}
        {onSelectStopwatch && (
          <button
            type="button"
            className={isStopwatch ? styles.presetSelected : ""}
            disabled={disabled}
            aria-pressed={isStopwatch}
            onClick={onSelectStopwatch}
          >
            <strong>Serbest</strong>
            <small>Açık sayaç</small>
          </button>
        )}
        {prayerPreset?.inRange && (
          <button
            type="button"
            className={`${styles.prayerPresetBtn} ${isPrayerSelected ? styles.presetSelected : ""}`}
            disabled={disabled}
            aria-pressed={isPrayerSelected}
            onClick={() => onSelect(prayerPreset.minutes)}
            title={`${prayerPreset.city} · ${prayerPreset.prayerName} vakti ${prayerPreset.clockTime}`}
          >
            <strong>🕌 {prayerPreset.minutes} dk</strong>
            <small>{prayerPreset.toLabel} ({prayerPreset.clockTime})</small>
          </button>
        )}
      </div>
      {prayerPreset && !prayerPreset.inRange && (
        <p className={styles.prayerHintPill}>
          🕌 Sıradaki vakit: <strong>{prayerPreset.prayerName}</strong> ({prayerPreset.clockTime} · {prayerPreset.city})
        </p>
      )}
    </div>
  );
}
