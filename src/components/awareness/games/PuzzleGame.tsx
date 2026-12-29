"use client";

import { useEffect, useState } from "react";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

export type PuzzlePresetId =
  | "kefiye"
  | "kudus"
  | "yafa"
  | "akka"
  | "iydgah"
  | "kariz"
  | "hotan"
  | "yarkent";

export const PUZZLE_PRESETS: Array<{
  id: PuzzlePresetId;
  label: string;
  region: "Filistin" | "Doğu Türkistan";
  story: string;
  cardId: string;
}> = [
  {
    id: "kefiye",
    label: "Kefiye",
    region: "Filistin",
    story: "Kefiyedeki balık ağı Akdeniz’i, şeritler kadim ticaret yollarını, yapraklar ise zeytinle toprağa bağlılığı simgeler.",
    cardId: "p-occupation",
  },
  {
    id: "kudus",
    label: "Kubbetü’s-Sahra",
    region: "Filistin",
    story: "144 dönümlük Mescid-i Aksa hareminin kalbindeki sekizgen yapı, Kudüs’ün bin yılı aşan mimari mührüdür.",
    cardId: "p-nakba",
  },
  {
    id: "yafa",
    label: "Yafa Portakalı",
    region: "Filistin",
    story: "19. yüzyıldan itibaren Filistinli çiftçilerin emeğiyle yetişen Yafa portakalı, bereket ve ev hafızasının simgesidir.",
    cardId: "p-refugees",
  },
  {
    id: "akka",
    label: "Akka Surları",
    region: "Filistin",
    story: "Cezzar Ahmed Paşa komutasındaki Osmanlı savunması 1799’da Napolyon kuşatmasını bu kıyı surları önünde durdurdu.",
    cardId: "p-nakba",
  },
  {
    id: "iydgah",
    label: "Kaşgar İydgah",
    region: "Doğu Türkistan",
    story: "1442’de inşa edilen İydgah Camii, asırlardır Kaşgar’ın bayram namazları ve ilim hafızasının merkezidir.",
    cardId: "e-history",
  },
  {
    id: "kariz",
    label: "Turfan Kariz",
    region: "Doğu Türkistan",
    story: "Tanrı Dağları’ndan eriyen kar sularını çöl sıcağında yer altından bağlara taşıyan bin yıllık Uygur mühendisliği.",
    cardId: "e-history",
  },
  {
    id: "hotan",
    label: "Hotan Etlesi",
    region: "Doğu Türkistan",
    story: "Taklamakan güneyindeki Hotan’da doğal boyalarla dokunan dalgalı etles (atlas) ipeği Uygur zarafetini yaşatır.",
    cardId: "e-suppression",
  },
  {
    id: "yarkent",
    label: "On İki Makam",
    region: "Doğu Türkistan",
    story: "16. yüzyılda Yarkent’te sistemleştirilen Uygur On İki Makam geleneği UNESCO Somut Olmayan Kültürel Miras listesindedir.",
    cardId: "e-documentation",
  },
];

function shuffleTiles(): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === idx)) [arr[0], arr[1]] = [arr[1], arr[0]];
  return arr;
}

function ArtworkLayers({ preset }: { preset: PuzzlePresetId }) {
  switch (preset) {
    case "kefiye":
      return (
        <>
          <rect width="300" height="300" fill="#0d2b26" />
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
          <circle cx="150" cy="150" r="82" fill="#081d1a" stroke="#f3d999" strokeWidth="5" />
          <circle cx="150" cy="150" r="68" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="6 6" />
          <path d="M112 188 Q150 150 188 112" stroke="#f3d999" strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="132" cy="146" rx="18" ry="8" transform="rotate(-35 132 146)" fill="#10b981" />
          <ellipse cx="164" cy="122" rx="18" ry="8" transform="rotate(-25 164 122)" fill="#10b981" />
          <ellipse cx="154" cy="166" rx="18" ry="8" transform="rotate(28 154 166)" fill="#34d399" />
          <ellipse cx="176" cy="144" rx="16" ry="7" transform="rotate(32 176 144)" fill="#34d399" />
        </>
      );
    case "kudus":
      return (
        <>
          <rect width="300" height="300" fill="#091a24" />
          <circle cx="222" cy="64" r="24" fill="#f3d999" />
          <circle cx="232" cy="58" r="20" fill="#091a24" />
          <circle cx="72" cy="58" r="4" fill="#6ee7b7" />
          <circle cx="110" cy="40" r="3" fill="#f3d999" />
          <path d="M78 190 Q150 72 222 190 Z" fill="#c5a059" />
          <rect x="147" y="88" width="6" height="24" fill="#f3d999" />
          <circle cx="150" cy="84" r="6" fill="#f3d999" />
          <rect x="44" y="190" width="212" height="72" rx="6" fill="#0f766e" stroke="#f3d999" strokeWidth="3" />
          <path d="M74 262 V218 Q94 202 114 218 V262 Z" fill="#081d1a" />
          <path d="M130 262 V214 Q150 198 170 214 V262 Z" fill="#081d1a" />
          <path d="M186 262 V218 Q206 202 226 218 V262 Z" fill="#081d1a" />
          <rect x="0" y="262" width="300" height="38" fill="#0d2b26" />
        </>
      );
    case "yafa":
      return (
        <>
          <rect width="300" height="300" fill="#0c2a24" />
          <circle cx="150" cy="150" r="112" fill="#123d33" stroke="#f3d999" strokeWidth="3" />
          <path d="M150 66 Q180 48 214 68 Q186 92 150 86 Z" fill="#10b981" />
          <path d="M148 76 Q114 52 84 74 Q112 96 148 88 Z" fill="#34d399" />
          <circle cx="150" cy="162" r="66" fill="#ea580c" stroke="#fed7aa" strokeWidth="4" />
          <circle cx="132" cy="144" r="18" fill="#fb923c" opacity="0.65" />
          <circle cx="164" cy="182" r="4" fill="#fde68a" />
          <circle cx="176" cy="164" r="3" fill="#fde68a" />
          <path d="M40 256 Q150 232 260 256" stroke="#38bdf8" strokeWidth="6" fill="none" opacity="0.7" />
          <path d="M56 274 Q150 252 244 274" stroke="#7dd3fc" strokeWidth="4" fill="none" opacity="0.55" />
        </>
      );
    case "akka":
      return (
        <>
          <rect width="300" height="300" fill="#0f2937" />
          <circle cx="76" cy="70" r="28" fill="#fcd34d" opacity="0.9" />
          <rect x="0" y="218" width="300" height="82" fill="#0369a1" />
          <path d="M0 240 Q75 228 150 240 T300 240" stroke="#7dd3fc" strokeWidth="4" fill="none" />
          <path d="M0 264 Q75 252 150 264 T300 264" stroke="#bae6fd" strokeWidth="3" fill="none" opacity="0.7" />
          {/* Akka Kalesi surları ve kubbe */}
          <rect x="34" y="150" width="232" height="70" fill="#d6c5a3" stroke="#92754b" strokeWidth="3" />
          {[42, 74, 106, 138, 170, 202, 234].map((x) => (
            <rect key={x} x={x} y="136" width="18" height="16" fill="#d6c5a3" />
          ))}
          <path d="M110 150 Q150 86 190 150 Z" fill="#0d9488" stroke="#f3d999" strokeWidth="3" />
          <rect x="218" y="88" width="16" height="62" fill="#e7dcc5" />
          <polygon points="214,88 226,64 238,88" fill="#0d9488" />
        </>
      );
    case "iydgah":
      return (
        <>
          <rect width="300" height="300" fill="#13252f" />
          <circle cx="228" cy="60" r="22" fill="#fde68a" />
          <circle cx="236" cy="54" r="18" fill="#13252f" />
          {/* Kaşgar İydgah Camii sarı-altın taç kapısı ve iki minaresi */}
          <rect x="42" y="92" width="22" height="164" fill="#d9a441" stroke="#fef3c7" strokeWidth="2" />
          <rect x="236" y="92" width="22" height="164" fill="#d9a441" stroke="#fef3c7" strokeWidth="2" />
          <path d="M38 92 Q53 64 68 92 Z" fill="#0d9488" />
          <path d="M232 92 Q247 64 262 92 Z" fill="#0d9488" />
          <rect x="74" y="128" width="152" height="128" fill="#eab308" stroke="#fef3c7" strokeWidth="3" />
          <path d="M108 256 V178 Q150 138 192 178 V256 Z" fill="#0c2a24" stroke="#fef3c7" strokeWidth="3" />
          <path d="M126 256 V200 Q150 176 174 200 V256 Z" fill="#0f766e" />
          <rect x="0" y="256" width="300" height="44" fill="#0a201c" />
        </>
      );
    case "kariz":
      return (
        <>
          <rect width="300" height="300" fill="#1c2a36" />
          {/* Tanrı Dağları karlı zirveleri */}
          <polygon points="0,145 78,56 154,145" fill="#475569" />
          <polygon points="104,145 198,42 300,145" fill="#334155" />
          <polygon points="60,76 78,56 96,76" fill="#f8fafc" />
          <polygon points="174,68 198,42 222,68" fill="#f8fafc" />
          {/* Çöl yüzeyi ve yeraltı Kariz kanalları */}
          <rect x="0" y="145" width="300" height="155" fill="#785130" />
          <rect x="0" y="145" width="300" height="22" fill="#b4834b" />
          {/* Dikey kuyular */}
          {[56, 114, 172, 230].map((x) => (
            <rect key={x} x={x} y="160" width="12" height="84" fill="#1e293b" />
          ))}
          {/* Yeraltı mavi su tüneli */}
          <rect x="20" y="232" width="260" height="22" rx="10" fill="#0284c7" stroke="#7dd3fc" strokeWidth="3" />
          {/* Yeşil Turfan üzüm vahası */}
          <circle cx="256" cy="136" r="24" fill="#10b981" />
          <circle cx="232" cy="142" r="18" fill="#34d399" />
        </>
      );
    case "hotan":
      return (
        <>
          <rect width="300" height="300" fill="#171124" />
          {/* Hotan Etles (Atlas) dalgalı geometrik ipek desenleri */}
          <path d="M0 44 Q75 12 150 44 T300 44 V92 Q225 60 150 92 T0 92 Z" fill="#be123c" />
          <path d="M0 108 Q75 76 150 108 T300 108 V156 Q225 124 150 156 T0 156 Z" fill="#d97706" />
          <path d="M0 172 Q75 140 150 172 T300 172 V220 Q225 188 150 220 T0 220 Z" fill="#0d9488" />
          <path d="M0 236 Q75 204 150 236 T300 236 V284 Q225 252 150 284 T0 284 Z" fill="#eab308" />
          {/* Merkezde Hotan Yeşim Taşı madalyonu */}
          <polygon points="150,74 226,150 150,226 74,150" fill="#064e3b" stroke="#fef3c7" strokeWidth="5" />
          <polygon points="150,104 196,150 150,196 104,150" fill="#34d399" opacity="0.88" />
        </>
      );
    case "yarkent":
      return (
        <>
          <rect width="300" height="300" fill="#142322" />
          {/* 12 Makam'ı simgeleyen 12 altın ışın */}
          <circle cx="150" cy="150" r="112" fill="none" stroke="#c5a059" strokeWidth="3" strokeDasharray="8 6" />
          {Array.from({ length: 12 }, (_, idx) => {
            const angle = (idx * 30 * Math.PI) / 180;
            const x2 = 150 + Math.cos(angle) * 102;
            const y2 = 150 + Math.sin(angle) * 102;
            return (
              <line
                key={idx}
                x1="150"
                y1="150"
                x2={x2}
                y2={y2}
                stroke="#f3d999"
                strokeWidth="2.5"
                opacity="0.5"
              />
            );
          })}
          {/* Geleneksel Uygur Dutar / Rebap silueti */}
          <circle cx="150" cy="196" r="46" fill="#92400e" stroke="#f3d999" strokeWidth="4" />
          <circle cx="150" cy="196" r="18" fill="#0d9488" />
          <rect x="144" y="54" width="12" height="106" rx="5" fill="#d97706" stroke="#fef3c7" strokeWidth="2" />
          <line x1="148" y1="62" x2="148" y2="220" stroke="#fef3c7" strokeWidth="1.6" />
          <line x1="152" y1="62" x2="152" y2="220" stroke="#fef3c7" strokeWidth="1.6" />
        </>
      );
  }
}

export default function PuzzleGame({
  onComplete,
}: {
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const [preset, setPreset] = useState<PuzzlePresetId>("kefiye");
  const [order, setOrder] = useState<number[]>(() => shuffleTiles());
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [showPreview, setShowPreview] = useState(false);

  const meta = PUZZLE_PRESETS.find((p) => p.id === preset) ?? PUZZLE_PRESETS[0];
  const solvedCount = order.filter((piece, idx) => piece === idx).length;
  const isSolved = solvedCount === 9;

  useEffect(() => {
    if (!isSolved) return;
    const timer = window.setTimeout(() => {
      onComplete({
        rpEarned: moves <= 12 ? 60 : 55,
        summary: `${meta.label} (${meta.region}) bulmacasını ${moves} hamlede tamamladın. ${meta.story}`,
        preferredCardId: meta.cardId,
      });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [isSolved, meta.cardId, meta.label, meta.region, meta.story, moves, onComplete]);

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

  const changePreset = (nextPreset: PuzzlePresetId) => {
    setPreset(nextPreset);
    setOrder(shuffleTiles());
    setSelectedIdx(null);
    setMoves(0);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.puzzleToolbar}>
        <div className={styles.presetRow}>
          {PUZZLE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`${styles.presetBtn} ${preset === p.id ? styles.presetBtnActive : ""}`}
              onClick={() => changePreset(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className={styles.hudPill}>
          {solvedCount}/9 · {moves} Hamle
        </span>
      </div>

      <p style={{ margin: 0, fontSize: "12.5px", color: "var(--sah-muted, #5c6a78)" }}>
        <strong>{meta.region} · {meta.label}:</strong> Yerlerini değiştirmek istediğin iki parçaya sırayla dokun.
      </p>

      {showPreview && (
        <div className={styles.puzzlePreview}>
          <svg viewBox="0 0 300 300" aria-label={`${meta.label} önizlemesi`}>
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
