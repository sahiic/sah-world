"use client";

import { useEffect, useState } from "react";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

type PresetId = "kefiye" | "kudus";

function shuffleTiles(): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Eğer şans eseri çözülmüş gelirse ilk iki parçayı değiştir
  if (arr.every((v, idx) => v === idx)) [arr[0], arr[1]] = [arr[1], arr[0]];
  return arr;
}

function ArtworkLayers({ preset }: { preset: PresetId }) {
  if (preset === "kefiye") {
    return (
      <>
        <rect width="300" height="300" fill="#0d2b26" />
        {/* Kefiye balık ağı geometrisi */}
        <g stroke="#c5a059" strokeWidth="3" opacity="0.55">
          <line x1="0" y1="60" x2="240" y2="300" />
          <line x1="60" y1="0" x2="300" y2="240" />
          <line x1="150" y1="0" x2="300" y2="150" />
          <line x1="0" y1="150" x2="150" y2="300" />
          <line x1="240" y1="0" x2="0" y2="240" />
          <line x1="300" y1="60" x2="60" y2="300" />
          <line x1="150" y1="0" x2="0" y2="150" />
          <line x1="300" y1="150" x2="150" y2="300" />
        </g>
        {/* Merkezde altın madalyon & zeytin dalı */}
        <circle cx="150" cy="150" r="82" fill="#081d1a" stroke="#f3d999" strokeWidth="5" />
        <circle cx="150" cy="150" r="68" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="6 6" />
        <path d="M112 188 Q150 150 188 112" stroke="#f3d999" strokeWidth="5" strokeLinecap="round" fill="none" />
        <ellipse cx="132" cy="146" rx="18" ry="8" transform="rotate(-35 132 146)" fill="#10b981" />
        <ellipse cx="164" cy="122" rx="18" ry="8" transform="rotate(-25 164 122)" fill="#10b981" />
        <ellipse cx="154" cy="166" rx="18" ry="8" transform="rotate(28 154 166)" fill="#34d399" />
        <ellipse cx="176" cy="144" rx="16" ry="7" transform="rotate(32 176 144)" fill="#34d399" />
      </>
    );
  }

  return (
    <>
      <rect width="300" height="300" fill="#091a24" />
      {/* Gökyüzü hilal ve yıldız */}
      <circle cx="222" cy="64" r="24" fill="#f3d999" />
      <circle cx="232" cy="58" r="20" fill="#091a24" />
      <circle cx="72" cy="58" r="4" fill="#6ee7b7" />
      <circle cx="110" cy="40" r="3" fill="#f3d999" />
      <circle cx="164" cy="52" r="3.5" fill="#6ee7b7" />
      {/* Kubbe silueti */}
      <path d="M78 190 Q150 72 222 190 Z" fill="#c5a059" />
      <rect x="147" y="88" width="6" height="24" fill="#f3d999" />
      <circle cx="150" cy="84" r="6" fill="#f3d999" />
      {/* Sekizgen yapı gövdesi ve kemerler */}
      <rect x="44" y="190" width="212" height="72" rx="6" fill="#0f766e" stroke="#f3d999" strokeWidth="3" />
      <path d="M74 262 V218 Q94 202 114 218 V262 Z" fill="#081d1a" />
      <path d="M130 262 V214 Q150 198 170 214 V262 Z" fill="#081d1a" />
      <path d="M186 262 V218 Q206 202 226 218 V262 Z" fill="#081d1a" />
      <rect x="0" y="262" width="300" height="38" fill="#0d2b26" />
    </>
  );
}

export default function PuzzleGame({
  onComplete,
}: {
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const [preset, setPreset] = useState<PresetId>("kefiye");
  const [order, setOrder] = useState<number[]>(() => shuffleTiles());
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [showPreview, setShowPreview] = useState(false);

  const solvedCount = order.filter((piece, idx) => piece === idx).length;
  const isSolved = solvedCount === 9;

  useEffect(() => {
    if (!isSolved) return;
    const timer = window.setTimeout(() => {
      onComplete({
        rpEarned: moves <= 12 ? 60 : 55,
        summary: `${preset === "kefiye" ? "Kefiye & Zeytin" : "Kudüs Silueti"} bulmacasını ${moves} hamlede tamamladın.`,
        preferredCardId: preset === "kefiye" ? "p-occupation" : "p-nakba",
      });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [isSolved, moves, onComplete, preset]);

  const handleTileClick = (idx: number) => {
    if (isSolved) return;
    if (selectedIdx === null) {
      setSelectedIdx(idx);
      return;
    }
    if (selectedIdx === idx) {
      setSelectedIdx(null);
      return;
    }
    const next = [...order];
    [next[selectedIdx], next[idx]] = [next[idx], next[selectedIdx]];
    setOrder(next);
    setMoves((m) => m + 1);
    setSelectedIdx(null);
  };

  const changePreset = (nextPreset: PresetId) => {
    setPreset(nextPreset);
    setOrder(shuffleTiles());
    setSelectedIdx(null);
    setMoves(0);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.puzzleToolbar}>
        <div className={styles.presetRow}>
          <button
            type="button"
            className={`${styles.presetBtn} ${preset === "kefiye" ? styles.presetBtnActive : ""}`}
            onClick={() => changePreset("kefiye")}
          >
            Kefiye Motifi
          </button>
          <button
            type="button"
            className={`${styles.presetBtn} ${preset === "kudus" ? styles.presetBtnActive : ""}`}
            onClick={() => changePreset("kudus")}
          >
            Kudüs Silueti
          </button>
        </div>
        <span className={styles.hudPill}>
          {solvedCount}/9 · {moves} Hamle
        </span>
      </div>

      <p style={{ margin: 0, fontSize: "12.5px", color: "var(--sah-muted, #5c6a78)" }}>
        Yerlerini değiştirmek istediğin iki parçaya sırayla dokun.
      </p>

      {showPreview && (
        <div className={styles.puzzlePreview}>
          <svg viewBox="0 0 300 300" aria-label="Hedef görsel önizlemesi">
            <ArtworkLayers preset={preset} />
          </svg>
        </div>
      )}

      <div className={styles.puzzleBoard}>
        {order.map((pieceId, slotIdx) => {
          const r = Math.floor(pieceId / 3);
          const c = pieceId % 3;
          const isSelected = selectedIdx === slotIdx;
          const isCorrect = pieceId === slotIdx;
          const cls = `${styles.puzzleTile} ${isSelected ? styles.puzzleTileSelected : ""} ${
            isCorrect ? styles.puzzleTileCorrect : ""
          }`;
          return (
            <button
              key={slotIdx}
              type="button"
              className={cls}
              onClick={() => handleTileClick(slotIdx)}
              aria-label={`Parça ${slotIdx + 1}`}
            >
              <svg viewBox={`${c * 100} ${r * 100} 100 100`}>
                <ArtworkLayers preset={preset} />
              </svg>
            </button>
          );
        })}
      </div>

      <div className={styles.actionRow}>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => setShowPreview((v) => !v)}
        >
          {showPreview ? "Önizlemeyi Gizle" : "Önizleme"}
        </button>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => {
            setOrder(shuffleTiles());
            setSelectedIdx(null);
            setMoves(0);
          }}
        >
          Karıştır
        </button>
      </div>
    </div>
  );
}
