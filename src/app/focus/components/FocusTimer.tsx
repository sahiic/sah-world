"use client";

import {
  FocusPresets,
  FocusStudioIntro,
  type PrayerFocusPreset,
} from "@/components/core/FocusAmbience";
import { AMBIENT_SOUNDS } from "@/hooks/useAmbientSound";
import { QUIET_LIBRARY_SESSION_KEY } from "@/lib/communityHub";
import { getFocusBackground } from "@/lib/focusBackgrounds";
import {
  cleanPrayerTime,
  fetchPrayerDay,
  getPrayerPeriod,
  type PrayerDay,
  type PrayerLocation,
  type PrayerTimingKey,
} from "@/lib/prayerTimes";
import { useAuthStore } from "@/store/useAuthStore";
import { useFocusStore } from "@/stores/focusStore";
import { formatTimer } from "@/utils/timerUtils";
import {
  Headphones,
  Hourglass,
  Target,
  Timer,
  Video,
  Waves,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import styles from "../focus.module.css";
import TimerControls from "./TimerControls";

const modeLabels = {
  focus: "Odaklanma",
  shortBreak: "Kısa Mola",
  longBreak: "Uzun Mola",
};

const PRAYER_DATIVE_LABELS: Record<PrayerTimingKey, string> = {
  Fajr: "İmsak’a",
  Sunrise: "Güneş’e",
  Dhuhr: "Öğle’ye",
  Asr: "İkindi’ye",
  Maghrib: "Akşam’a",
  Isha: "Yatsı’ya",
};

const STUDY_SUBJECT_CHIPS = [
  { id: "ders", emoji: "📚", label: "Ders Çalışma", defaultTask: "Ders çalışma bloğu" },
  { id: "sinav", emoji: "📝", label: "Sınav Hazırlık", defaultTask: "Sınav hazırlık & soru çözümü" },
  { id: "kod", emoji: "💻", label: "Proje / Kod", defaultTask: "Proje & kod geliştirme" },
  { id: "okuma", emoji: "📖", label: "Okuma", defaultTask: "Derin okuma & not çıkarma" },
  { id: "tefekkur", emoji: "🤲", label: "Tefekkür", defaultTask: "Sessiz tefekkür & iç muhasebe" },
] as const;

const DEFAULT_Tasks_SET = new Set<string>(
  STUDY_SUBJECT_CHIPS.map((c) => c.defaultTask),
);

const DEFAULT_PRAYER_LOCATION: PrayerLocation = {
  city: "Bursa",
  country: "Türkiye",
  latitude: null,
  longitude: null,
};

function computePrayerPreset(day: PrayerDay, city: string): PrayerFocusPreset {
  const period = getPrayerPeriod(day, new Date());
  const rawMinutes = Math.floor(period.secondsUntilNext / 60);
  // 2 dakikalık sakin hazırlık/abdest payı bırak (kısa sürelerde en az 5 dk).
  const blockMinutes = rawMinutes > 12 ? rawMinutes - 2 : Math.max(5, rawMinutes);
  const inRange = rawMinutes >= 6 && blockMinutes <= 180;
  return {
    minutes: blockMinutes,
    prayerName: period.next.label,
    toLabel: PRAYER_DATIVE_LABELS[period.next.key] ?? `${period.next.label} vaktine`,
    clockTime: cleanPrayerTime(day.timings[period.next.key]),
    city,
    inRange,
  };
}

export default function FocusTimer({
  onStart,
  taskDraft,
  setTaskDraft,
  onOpenTimerSettings,
  onOpenSound,
  onOpenBackground,
}: {
  onStart: () => void;
  taskDraft: string;
  setTaskDraft: (value: string) => void;
  onOpenTimerSettings: () => void;
  onOpenSound: () => void;
  onOpenBackground: () => void;
}) {
  const mode = useFocusStore((state) => state.mode);
  const timerKind = useFocusStore((state) => state.timerKind);
  const timeLeft = useFocusStore((state) => state.timeLeft);
  const totalTime = useFocusStore((state) => state.totalTime);
  const isRunning = useFocusStore((state) => state.isRunning);
  const sessionStartTime = useFocusStore((state) => state.sessionStartTime);
  const currentRound = useFocusStore((state) => state.currentRound);
  const totalRounds = useFocusStore((state) => state.totalRounds);
  const currentNiyet = useFocusStore((state) => state.currentNiyet);
  const currentTag = useFocusStore((state) => state.currentTag);
  const soundVolumes = useFocusStore((state) => state.soundVolumes);
  const soundMuted = useFocusStore((state) => state.soundMuted || state.soundVolume === 0);
  const isPaused = useFocusStore((state) => state.isPaused);
  const backgroundId = useFocusStore((state) => state.backgroundId);
  const setNiyet = useFocusStore((state) => state.setNiyet);
  const setTag = useFocusStore((state) => state.setTag);
  const profileCity = useAuthStore((s) => s.profile?.location_city ?? null);
  const profileCountry = useAuthStore((s) => s.profile?.location_country ?? null);
  const profileLat = useAuthStore((s) => s.profile?.location_lat ?? null);
  const profileLng = useAuthStore((s) => s.profile?.location_lng ?? null);

  const [prayerPreset, setPrayerPreset] = useState<PrayerFocusPreset | null>(null);
  const [libraryCircle, setLibraryCircle] = useState<{
    groupId: string;
    groupName: string;
    matesCount: number;
  } | null>(null);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(QUIET_LIBRARY_SESSION_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        groupId?: string;
        groupName?: string;
        matesCount?: number;
      };
      if (parsed?.groupName) {
        setLibraryCircle({
          groupId: parsed.groupId ?? "",
          groupName: parsed.groupName,
          matesCount: Math.max(0, Number(parsed.matesCount) || 0),
        });
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (sessionStartTime) return;
    let location: PrayerLocation = DEFAULT_PRAYER_LOCATION;
    if (profileCity) {
      location = {
        city: profileCity,
        country: profileCountry || "Türkiye",
        latitude: profileLat,
        longitude: profileLng,
      };
    } else {
      try {
        const stored = JSON.parse(
          window.localStorage.getItem("sah-prayer-location-v1") || "null",
        ) as PrayerLocation | null;
        if (stored?.city) location = stored;
      } catch {
        /* ignore */
      }
    }

    const todayKey = new Date().toLocaleDateString("en-CA");
    const cacheKey = `sah-focus-prayer-day-v1:${location.city}:${todayKey}`;
    const controller = new AbortController();
    let activeDay: PrayerDay | null = null;

    const refreshFromDay = (day: PrayerDay) => {
      activeDay = day;
      setPrayerPreset(computePrayerPreset(day, location.city));
    };

    try {
      const cached = window.sessionStorage.getItem(cacheKey);
      if (cached) {
        refreshFromDay(JSON.parse(cached) as PrayerDay);
      }
    } catch {
      /* ignore */
    }

    if (!activeDay) {
      void fetchPrayerDay(location, new Date(), controller.signal)
        .then((day) => {
          try {
            window.sessionStorage.setItem(cacheKey, JSON.stringify(day));
          } catch {
            /* ignore */
          }
          refreshFromDay(day);
        })
        .catch(() => {
          /* offline or blocked — presets still work seamlessly */
        });
    }

    const interval = window.setInterval(() => {
      if (activeDay) setPrayerPreset(computePrayerPreset(activeDay, location.city));
    }, 30000);

    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, [profileCity, profileCountry, profileLat, profileLng, sessionStartTime]);

  const radius = 150;
  const circumference = 2 * Math.PI * radius;
  const progress =
    timerKind === "stopwatch"
      ? (timeLeft % 3600) / 3600
      : totalTime > 0
        ? (totalTime - timeLeft) / totalTime
        : 0;
  const activeSound = AMBIENT_SOUNDS.find(
    (sound) => (soundVolumes[sound.id] ?? 0) > 0,
  );
  const activeSounds = AMBIENT_SOUNDS.filter(
    (sound) => (soundVolumes[sound.id] ?? 0) > 0,
  ).length;
  const durationLabel =
    timerKind === "stopwatch"
      ? "Serbest sayaç"
      : `${Math.max(1, Math.round(totalTime / 60))} dk`;
  const activeBackground = getFocusBackground(backgroundId);

  const attachTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const task = taskDraft.trim();
    if (!task) return;
    setNiyet(task);
    setTaskDraft("");
  };

  const handleSubjectChip = (chip: (typeof STUDY_SUBJECT_CHIPS)[number]) => {
    if (sessionStartTime) return;
    if (currentTag === chip.label) {
      setTag("");
      if (DEFAULT_Tasks_SET.has(currentNiyet)) {
        setNiyet("");
      }
      return;
    }
    setTag(chip.label);
    if (!currentNiyet || DEFAULT_Tasks_SET.has(currentNiyet)) {
      setNiyet(chip.defaultTask);
    }
  };

  return (
    <section
      className={`focus-timer-stage ${styles.timerCard} ${styles[mode]} ${isRunning ? styles.timerRunning : ""}`}
      aria-label="Odaklanma zamanlayıcısı"
    >
      <div className={styles.timerAura} aria-hidden />
      <FocusStudioIntro active={Boolean(sessionStartTime)} />
      {libraryCircle && (
        <div className={styles.libraryBanner} role="status">
          <span aria-hidden="true">🕯️</span>
          <span>
            <strong>{libraryCircle.groupName}</strong> ·{" "}
            {libraryCircle.matesCount > 0
              ? `${libraryCircle.matesCount} arkadaşınla Sessiz Kütüphane’desin`
              : "Sessiz Kütüphane masası açık"}
          </span>
          <button
            type="button"
            aria-label="Sessiz Kütüphane bilgisini kapat"
            onClick={() => {
              setLibraryCircle(null);
              try {
                window.sessionStorage.removeItem(QUIET_LIBRARY_SESSION_KEY);
              } catch {}
            }}
          >
            <X aria-hidden />
          </button>
        </div>
      )}
      <div className={`focus-mode-eyebrow ${styles.timerEyebrow}`}>
        {timerKind === "stopwatch" ? (
          <Timer aria-hidden />
        ) : (
          <Waves aria-hidden />
        )}
        <span>
          {timerKind === "stopwatch" ? "Serbest çalışma" : "Vakit & odak ritmi"}
        </span>
      </div>

      {!sessionStartTime && mode === "focus" && (
        <div
          className={styles.subjectChipRow}
          role="group"
          aria-label="Hızlı odak alanı seç"
        >
          {STUDY_SUBJECT_CHIPS.map((chip) => {
            const active = currentTag === chip.label;
            return (
              <button
                key={chip.id}
                type="button"
                className={`${styles.subjectChip} ${active ? styles.subjectChipActive : ""}`}
                aria-pressed={active}
                onClick={() => handleSubjectChip(chip)}
              >
                <span aria-hidden="true">{chip.emoji}</span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="focus-task-slot">
        {currentNiyet ? (
          <span className="focus-task-chip">
            <i aria-hidden />
            {currentTag && !currentNiyet.toLocaleLowerCase("tr-TR").includes(currentTag.toLocaleLowerCase("tr-TR")) && (
              <small className={styles.taskTagBadge}>{currentTag}</small>
            )}
            <strong>{currentNiyet}</strong>
            {isRunning && <b aria-label="Oturum etkin" />}
            {!sessionStartTime && (
              <button
                type="button"
                onClick={() => {
                  setNiyet("");
                  setTag("");
                }}
                aria-label="Odak görevini kaldır"
              >
                <X aria-hidden />
              </button>
            )}
          </span>
        ) : (
          !sessionStartTime && (
            <form onSubmit={attachTask}>
              <span>
                <Target aria-hidden />
              </span>
              <input
                value={taskDraft}
                onChange={(event) => setTaskDraft(event.target.value)}
                maxLength={100}
                placeholder="Bugün hangi derse veya işe odaklanacaksın?"
                aria-label="Odak görevi"
              />
              <button type="submit">Seç</button>
            </form>
          )
        )}
      </div>

      {!sessionStartTime && (
        <FocusPresets
          minutes={timerKind === "pomodoro" && mode === "focus" ? Math.round(totalTime / 60) : null}
          isStopwatch={timerKind === "stopwatch"}
          disabled={Boolean(sessionStartTime)}
          prayerPreset={prayerPreset}
          onSelect={(minutes) => {
            const store = useFocusStore.getState();
            store.setTimerKind("pomodoro");
            store.setMode("focus");
            store.updateSettings({ focusDuration: minutes });
          }}
          onSelectStopwatch={() => {
            const store = useFocusStore.getState();
            store.setTimerKind("stopwatch");
          }}
        />
      )}

      <div
        className={`focus-dial ${isRunning ? "is-running" : ""} ${styles.timerDial}`}
      >
        <svg viewBox="0 0 340 340" aria-hidden>
          <circle className={styles.timerTrack} cx="170" cy="170" r={radius} />
          <circle
            className={`focus-progress-ring ${styles.timerProgress}`}
            cx="170"
            cy="170"
            r={radius}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
          />
        </svg>
        <div
          className={styles.timerValue}
          role="timer"
          aria-live="off"
          aria-label={modeLabels[mode]}
        >
          <strong>{formatTimer(timeLeft)}</strong>
          {timerKind === "pomodoro" && (
            <div
              className={styles.rounds}
              aria-label={`Tur ${currentRound} / ${totalRounds}`}
            >
              <span>Tur</span>
              {Array.from({ length: totalRounds }, (_, index) => (
                <i
                  key={index}
                  className={index < currentRound ? styles.roundDone : ""}
                  aria-hidden
                />
              ))}
              <b>
                {currentRound}/{totalRounds}
              </b>
            </div>
          )}
          <span>
            {isPaused
              ? "Duraklatıldı"
              : timerKind === "stopwatch"
                ? "Serbest çalışma"
                : modeLabels[mode]}
          </span>
        </div>
      </div>

      <TimerControls onStart={onStart} />

      <nav className="focus-controls" aria-label="Zamanlayıcı ayarları">
        <button type="button" onClick={onOpenTimerSettings}>
          <span>
            <Hourglass aria-hidden />
          </span>
          <strong>Zamanlayıcı</strong>
          <small>{durationLabel}</small>
        </button>
        <button type="button" onClick={onOpenSound}>
          <span>
            <Headphones aria-hidden />
          </span>
          <strong>Arka Plan Sesi</strong>
          <small>
            {soundMuted
              ? "Sessize alındı"
              : activeSounds > 1
                ? `${activeSounds} sesli karışım`
                : activeSound?.name ?? "Sessiz"}
          </small>
        </button>
        <button type="button" onClick={onOpenBackground}>
          <span>
            <Video aria-hidden />
          </span>
          <strong>Manzara</strong>
          <small>{activeBackground.label}</small>
        </button>
      </nav>
      <p className={styles.sessionHint}>
        {isPaused
          ? "Süren korundu. Hazır olduğunda kaldığın yerden devam et."
          : sessionStartTime
            ? "Başka bir sekmeye geçsen de oturumun arka planda korunur."
            : "Tamamlanan her odak bloğu Fidanını sular ve XH kazandırır."}
      </p>
    </section>
  );
}
