"use client";

import { useEffect, useMemo, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { useActivityLog } from "@/hooks/useActivityLog";
import { buildActivityFeed, dayKey, mapIntegratedActivities } from "@/lib/activity";
import { getLevelForXP } from "@/lib/constants";
import { getFidanAtmosphere, type FidanAtmosphere } from "@/lib/fidanAtmosphere";
import { getPrayerPeriod, type PrayerDay, type PrayerTimingKey } from "@/lib/prayerTimes";
import {
  activateEmanetForToday,
  deactivateEmanetForToday,
  isEmanetActiveOnDate,
  loadEmanetState,
  MONTHLY_EMANET_QUOTA,
  remainingEmanetQuota,
  saveEmanetState,
  type EmanetShieldState,
} from "@/lib/streakShield";
import { loadVicdanState } from "@/lib/vicdanYolu";
import { useAuthStore } from "@/store/useAuthStore";
import { useJourneyStore } from "@/store/useJourneyStore";
import type { GrowthNavigationCue } from "./GrowthTree";
import styles from "./FidanHome.module.css";

const AFFIRMATIONS = [
  "Küçük ama düzenli bir adım, büyük başlangıçlardan değerlidir.",
  "Bugün kendine 15 dakikalık sakin bir odak alanı aç.",
  "Her kayıt köklerini biraz daha derinleştirir.",
  "İstikrar hızdan değil, geri dönmekten doğar.",
];

function getTimeGreeting(hour: number) {
  if (hour < 12) return "Hayırlı sabahlar";
  if (hour < 18) return "Hayırlı günler";
  return "Hayırlı akşamlar";
}

function fidanStageIndex(levelIndex: number): 0 | 1 | 2 | 3 | 4 {
  if (levelIndex <= 0) return 0;
  if (levelIndex <= 2) return 1;
  if (levelIndex <= 4) return 2;
  if (levelIndex <= 7) return 3;
  return 4;
}

const STAGE_TITLES = [
  "Tohum · İlk Niyet",
  "Filiz · Filizlenen Gayret",
  "Fidan · Kökleşen İstikrar",
  "Genç Ağaç · Sakin Gölge",
  "Çınar · Olgun Ritim",
] as const;

export default function DashboardView({
  onNavigate,
  onOpenTour,
}: {
  onNavigate: (view: string, cue?: GrowthNavigationCue) => void;
  onOpenTour?: () => void;
}) {
  const store = useJourneyStore();
  const profile = useAuthStore((state) => state.profile);
  const remoteActivity = useActivityLog();
  const [tapNonce, setTapNonce] = useState(0);
  const todayKey = dayKey(new Date());
  const [emanetOpen, setEmanetOpen] = useState(false);
  const [emanetState, setEmanetState] = useState<EmanetShieldState>(() => ({
    monthKey: todayKey.slice(0, 7),
    usedDates: [],
  }));
  const [activePrayerKey, setActivePrayerKey] = useState<PrayerTimingKey | null>(null);
  const [vicdanPlayedToday, setVicdanPlayedToday] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setEmanetState(loadEmanetState(todayKey));
      try {
        const vicdan = loadVicdanState();
        setVicdanPlayedToday(vicdan.lastPlayDate === todayKey);
      } catch {
        /* ignore */
      }
      // Reuse cached prayer day if already fetched in Mekânlar/Attention (zero extra requests)
      try {
        const city =
          profile?.location_city ||
          (JSON.parse(window.localStorage.getItem("sah-prayer-location-v1") || "null") as { city?: string } | null)?.city ||
          "Bursa";
        const cached = window.sessionStorage.getItem(`sah-focus-prayer-day-v1:${city}:${todayKey}`);
        if (cached) {
          const parsed = JSON.parse(cached) as PrayerDay;
          setActivePrayerKey(getPrayerPeriod(parsed, new Date()).active.key);
        }
      } catch {
        /* fallback to solar hour */
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [profile?.location_city, todayKey]);

  const atmosphere = useMemo(
    () => getFidanAtmosphere(new Date().getHours(), activePrayerKey),
    [activePrayerKey],
  );
  const emanetActiveToday = isEmanetActiveOnDate(emanetState, todayKey);
  const emanetRemaining = remainingEmanetQuota(emanetState, todayKey);

  const toggleEmanetToday = () => {
    const res = emanetActiveToday
      ? deactivateEmanetForToday(emanetState, todayKey)
      : activateEmanetForToday(emanetState, todayKey);
    if (res.changed) {
      setEmanetState(res.state);
      saveEmanetState(res.state);
    }
  };

  const localEvents = useMemo(
    () => buildActivityFeed(store),
    [
      store.journal,
      store.quranNotes,
      store.hadisNotes,
      store.eisenhower,
      store.lessons,
      store.sukurList,
      store.focusSessions,
    ],
  );
  const events = useMemo(
    () =>
      remoteActivity.items.length
        ? mapIntegratedActivities(remoteActivity.items)
        : localEvents,
    [remoteActivity.items, localEvents],
  );

  const todayCategories = useMemo(
    () =>
      new Set(
        events
          .filter((e) => dayKey(e.createdAt) === todayKey)
          .map((e) => e.category),
      ),
    [events, todayKey],
  );

  const { level, nextLevel, index: levelIndex } = getLevelForXP(store.xp);
  const stage = fidanStageIndex(levelIndex);
  const progressPct = nextLevel
    ? Math.max(
        4,
        Math.min(
          100,
          Math.round(((store.xp - level.xp) / Math.max(1, nextLevel.xp - level.xp)) * 100),
        ),
      )
    : 100;

  const firstName = profile?.display_name?.trim().split(/\s+/)[0] || "Yolcu";
  const todayLabel = new Intl.DateTimeFormat("tr-TR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  const greetingPrefix = getTimeGreeting(new Date().getHours());

  const dailySteps = [
    {
      id: "focus",
      icon: "target-arrow",
      title: "Attention · Odaklan",
      note: "Kısa bir odak oturumu başlat",
      done: todayCategories.has("focus"),
    },
    {
      id: "journal",
      icon: "pencil",
      title: "Günlük · 1 Cümle Bırak",
      note: "Bugünden kalan niyeti veya notu kaydet",
      done: todayCategories.has("journal"),
    },
    {
      id: "awareness",
      icon: "world-heart",
      title: "Mazlum Coğrafyalar",
      note: "1 bölüm oku veya Vicdan Yolu’nda oyna",
      done: todayCategories.has("awareness") || vicdanPlayedToday,
    },
  ];
  const doneCount = dailySteps.filter((s) => s.done).length;
  const activeHint =
    tapNonce > 0
      ? AFFIRMATIONS[(tapNonce - 1) % AFFIRMATIONS.length]
      : atmosphere.note;

  return (
    <div className={styles.shell}>
      <header className={styles.topBar}>
        <div className={styles.greetingGroup}>
          <span className={styles.dateKicker}>{todayLabel}</span>
          <h1 className={styles.greeting}>
            {greetingPrefix}, {firstName}.
          </h1>
        </div>

        <div className={styles.topPills}>
          <button
            type="button"
            className={`${styles.streakPill} ${emanetActiveToday ? styles.streakPillShielded : ""}`}
            aria-expanded={emanetOpen}
            aria-label={`${store.streak.current} günlük seri · Emanet Molası ayarları`}
            onClick={() => setEmanetOpen((open) => !open)}
          >
            <AppIcon name={emanetActiveToday ? "shield-check" : "flame"} />
            <span>
              {emanetActiveToday
                ? `${store.streak.current} gün · Emanet Korumalı`
                : `${store.streak.current} gün seri`}
            </span>
            <span className={styles.shieldMiniCount} title="Aylık kalan Emanet Molası hakkı">
              🛡️ {emanetRemaining}
            </span>
          </button>
          {onOpenTour && (
            <button
              type="button"
              className={styles.tourBtn}
              onClick={onOpenTour}
            >
              <AppIcon name="compass" />
              <span>Nerede ne var?</span>
            </button>
          )}
        </div>
      </header>

      {emanetOpen && (
        <section className={styles.emanetCard} aria-label="Emanet Molası seri kalkanı">
          <div className={styles.emanetBody}>
            <span className={styles.emanetIcon} aria-hidden="true">
              🛡️
            </span>
            <div>
              <strong>Emanet Molası · Sınav &amp; Yoğun Gün Kalkanı</strong>
              <p>
                {emanetActiveToday
                  ? "Bugün Emanet Koruması açık. Dinlen veya sınavlarına odaklan; fidanının serisi güvende."
                  : "Sınav haftası, yolculuk ya da yorucu bir günde serin kırılmasın. Ayda 2 kez Emanet Molası açarak fidanını koruyabilirsin."}
              </p>
              <small>
                Bu ay kalan hak: <strong>{emanetRemaining} / {MONTHLY_EMANET_QUOTA}</strong>
              </small>
            </div>
          </div>
          <div className={styles.emanetActions}>
            <button
              type="button"
              className={emanetActiveToday ? styles.emanetCancelBtn : styles.emanetActivateBtn}
              disabled={!emanetActiveToday && emanetRemaining === 0}
              onClick={toggleEmanetToday}
            >
              {emanetActiveToday
                ? "Korumayı Kaldır"
                : emanetRemaining > 0
                  ? "Bugünü Emanete Al"
                  : "Bu Ayın Hakkı Doldu"}
            </button>
            <button
              type="button"
              className={styles.emanetCloseBtn}
              aria-label="Emanet Molası panelini kapat"
              onClick={() => setEmanetOpen(false)}
            >
              <AppIcon name="x" />
            </button>
          </div>
        </section>
      )}

      <div className={styles.grid}>
        <section
          className={styles.fidanCard}
          style={{ background: atmosphere.cardBackground }}
          aria-label="Canlı Fidanın"
        >
          <div className={styles.fidanCardHead}>
            <span className={styles.stageChip}>
              <AppIcon name="leaf" />
              <span>
                Seviye {levelIndex + 1}/10 · {level.name}
              </span>
            </span>
            <div className={styles.fidanMetaRight}>
              <span className={styles.atmospherePill}>
                <span aria-hidden="true">{atmosphere.emoji}</span>
                <span>{atmosphere.label}</span>
              </span>
              <span className={styles.xpBadge}>
                <AppIcon name="sparkles" />
                <span>{store.xp.toLocaleString("tr-TR")} XH</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            className={styles.stageButton}
            onClick={() => setTapNonce((n) => n + 1)}
            aria-label="Fidanına dokun"
          >
            <LivingFidanSvg stage={stage} rustleKey={tapNonce} atmosphere={atmosphere} />
            <span className={styles.stageHint}>{activeHint}</span>
          </button>

          <div className={styles.progressBlock}>
            <div className={styles.progressRow}>
              <strong>{STAGE_TITLES[stage]}</strong>
              <span>
                {nextLevel
                  ? `${nextLevel.name} için ${Math.max(0, nextLevel.xp - store.xp).toLocaleString("tr-TR")} XH kaldı`
                  : "En olgun seviyedesin"}
              </span>
            </div>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={styles.progressFill}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </section>

        <div className={styles.sideStack}>
          <section className={styles.stepsCard} aria-label="Bugünün adımları">
            <div className={styles.stepsHead}>
              <h2>Bugün fidanını besle</h2>
              <span className={styles.stepsCount}>{doneCount}/3</span>
            </div>

            <div className={styles.stepList}>
              {dailySteps.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  className={`${styles.stepBtn} ${step.done ? styles.stepDone : ""}`}
                  onClick={() => onNavigate(step.id)}
                >
                  <span className={styles.stepIcon}>
                    <AppIcon name={step.done ? "check" : step.icon} />
                  </span>
                  <span className={styles.stepText}>
                    <strong>{step.title}</strong>
                    <small>{step.note}</small>
                  </span>
                  <AppIcon name="chevron-right" />
                </button>
              ))}
            </div>
          </section>

          <button
            type="button"
            className={styles.communityBanner}
            onClick={() => onNavigate("community")}
          >
            <span className={styles.communityBannerIcon}>
              <AppIcon name="users-group" />
            </span>
            <span>
              <strong>Topluluk Çemberi</strong>
              <small>Arkadaşlarınla haftalık ortak hedef kur, birbirine teşvik gönder.</small>
            </span>
            <AppIcon name="arrow-right" />
          </button>
        </div>
      </div>
    </div>
  );
}

function LivingFidanSvg({
  stage,
  rustleKey,
  atmosphere,
}: {
  stage: 0 | 1 | 2 | 3 | 4;
  rustleKey: number;
  atmosphere: FidanAtmosphere;
}) {
  return (
    <svg
      className={styles.fidanSvg}
      viewBox="0 0 300 230"
      role="img"
      aria-label={STAGE_TITLES[stage]}
    >
      <defs>
        <radialGradient id="sahiSunGlow" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor={atmosphere.auraInner} stopOpacity="0.42" />
          <stop offset="65%" stopColor={atmosphere.auraOuter} stopOpacity="0.12" />
          <stop offset="100%" stopColor={atmosphere.auraOuter} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sahiSoil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6b4b36" />
          <stop offset="100%" stopColor="#3d271a" />
        </linearGradient>
        <linearGradient id="sahiLeafLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a7f3d0" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        <linearGradient id="sahiLeafDeep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>

      {/* Prayer-phase celestial motif (GPU-free static SVG shapes) */}
      {atmosphere.celestial === "moon" ? (
        <g opacity="0.82" aria-hidden="true">
          <path
            d="M242 26 A13 13 0 1 0 256 44 A10 10 0 1 1 242 26 Z"
            fill="#fef3c7"
          />
          <circle cx="222" cy="36" r="1.4" fill="#d1fae5" opacity="0.7" />
          <circle cx="72" cy="40" r="1.6" fill="#fef3c7" opacity="0.65" />
          <circle cx="96" cy="24" r="1.2" fill="#a7f3d0" opacity="0.6" />
        </g>
      ) : (
        <g opacity={atmosphere.celestial === "dusk" ? "0.75" : "0.65"} aria-hidden="true">
          <circle
            cx="244"
            cy="36"
            r="14"
            fill={atmosphere.celestial === "dusk" ? "#fbbf24" : "#fde68a"}
            opacity="0.35"
          />
          <circle
            cx="244"
            cy="36"
            r="8"
            fill={atmosphere.celestial === "dusk" ? "#fcd34d" : "#fef3c7"}
          />
        </g>
      )}

      {/* Soft sunlit breathing aura */}
      <circle
        className={styles.sunAura}
        cx="150"
        cy="112"
        r="92"
        fill="url(#sahiSunGlow)"
      />

      {/* Ground shadow & sculpted earth mound */}
      <ellipse cx="150" cy="202" rx="84" ry="15" fill="#041913" opacity="0.55" />
      <path
        d="M84 196 C100 172, 200 172, 216 196 C194 206, 106 206, 84 196 Z"
        fill="url(#sahiSoil)"
      />
      <ellipse cx="150" cy="186" rx="46" ry="7" fill="#7c5941" opacity="0.55" />

      {/* Living plant group with GPU-cheap gentle sway or tap rustle */}
      <g
        key={rustleKey}
        className={rustleKey > 0 ? styles.plantRustle : styles.plantSway}
      >
        {stage === 0 && (
          <>
            {/* Stage 0: Fresh glowing sprout */}
            <path
              d="M150 188 C150 162, 148 142, 150 118"
              stroke="#34d399"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M149 132 C122 126, 104 102, 114 88 C134 88, 149 106, 150 128 Z"
              fill="url(#sahiLeafLight)"
            />
            <path
              d="M151 124 C178 114, 196 90, 184 78 C164 80, 150 100, 150 122 Z"
              fill="url(#sahiLeafDeep)"
            />
            <circle cx="130" cy="100" r="3" fill="#ecfdf5" opacity="0.85" />
            <circle cx="171" cy="92" r="2.5" fill="#fde68a" opacity="0.8" />
          </>
        )}

        {stage === 1 && (
          <>
            {/* Stage 1: Graceful young sapling */}
            <path
              d="M150 188 C150 156, 147 126, 150 94"
              stroke="#8b5e3c"
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M149 144 C132 134, 122 122, 116 112" stroke="#8b5e3c" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M150 130 C168 122, 178 110, 184 100" stroke="#8b5e3c" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="116" cy="106" r="24" fill="url(#sahiLeafDeep)" />
            <circle cx="182" cy="96" r="26" fill="url(#sahiLeafDeep)" />
            <circle cx="150" cy="76" r="34" fill="url(#sahiLeafLight)" />
          </>
        )}

        {stage >= 2 && (
          <>
            {/* Stage 2-4: Mature sculpted tree scaling up smoothly */}
            <path
              d="M140 190 C143 160, 144 128, 145 96 L155 96 C156 128, 157 160, 160 190 Z"
              fill="#7c5236"
            />
            <path d="M146 132 C126 120, 114 106, 108 94" stroke="#7c5236" strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M154 126 C174 114, 186 102, 194 90" stroke="#7c5236" strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="108" cy="96" r={stage >= 4 ? 36 : 30} fill="url(#sahiLeafDeep)" />
            <circle cx="192" cy="96" r={stage >= 4 ? 36 : 30} fill="url(#sahiLeafDeep)" />
            <circle cx="130" cy="68" r={stage >= 3 ? 38 : 32} fill="url(#sahiLeafLight)" />
            <circle cx="172" cy="70" r={stage >= 3 ? 36 : 30} fill="url(#sahiLeafLight)" />
            <circle cx="150" cy="56" r={stage >= 4 ? 42 : 34} fill="url(#sahiLeafLight)" />
            {stage >= 3 && (
              <>
                <circle cx="122" cy="84" r="4" fill="#fde68a" opacity="0.9" />
                <circle cx="176" cy="78" r="4" fill="#fde68a" opacity="0.9" />
                <circle cx="150" cy="48" r="4.5" fill="#fef3c7" opacity="0.95" />
              </>
            )}
          </>
        )}
      </g>
    </svg>
  );
}
