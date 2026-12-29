"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Expand, Headphones, Pause, Play, Square, Timer } from "lucide-react";
import { useFocusStore } from "@/stores/focusStore";
import { ambientEngine } from "@/lib/ambientEngine";
import { focusStorageStatus } from "@/lib/focusStorage";
import { useTimer } from "@/hooks/useTimer";
import { useAmbientSound } from "@/hooks/useAmbientSound";
import { formatTimer } from "@/utils/timerUtils";
import SessionComplete from "@/app/focus/components/SessionComplete";
import styles from "@/app/focus/focus.module.css";

type WakeLockSentinelLike = {
  released?: boolean;
  release: () => Promise<void>;
};

export default function FocusSessionRuntime() {
  const isRunning = useFocusStore((s) => s.isRunning);
  const isPaused = useFocusStore((s) => s.isPaused);
  const mode = useFocusStore((s) => s.mode);
  const timerKind = useFocusStore((s) => s.timerKind);
  const timeLeft = useFocusStore((s) => s.timeLeft);
  const sessionStartTime = useFocusStore((s) => s.sessionStartTime);
  const currentNiyet = useFocusStore((s) => s.currentNiyet);
  const soundVolumes = useFocusStore((s) => s.soundVolumes);
  const soundVolume = useFocusStore((s) => s.soundVolume);
  const soundMuted = useFocusStore((s) => s.soundMuted);
  const pendingCompletedId = useFocusStore((s) => s.pendingCompletedSession?.id ?? "empty");

  const controls = useTimer();
  const { status, enable } = useAmbientSound();
  const [ready, setReady] = useState(false);
  const [confirmStop, setConfirmStop] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const storageWarning = useSyncExternalStore(
    focusStorageStatus.subscribe,
    focusStorageStatus.snapshot,
    () => "",
  );

  // 1. Initial rehydrate + cross-tab storage & visibility sync ONLY (never in a 1s loop!)
  useEffect(() => {
    void useFocusStore.persist.rehydrate();
    const readyTimer = window.setTimeout(() => setReady(true), 0);

    const handleReturn = () => {
      if (document.visibilityState !== "visible") return;
      const current = useFocusStore.getState();
      if (current.isRunning) {
        current.tick();
      } else {
        void useFocusStore.persist.rehydrate();
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === "sah-focus-sanctuary-v1") {
        void useFocusStore.persist.rehydrate();
      }
    };

    document.addEventListener("visibilitychange", handleReturn);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.clearTimeout(readyTimer);
      document.removeEventListener("visibilitychange", handleReturn);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // 2. Active clock tick ONLY while a session is actually running (0 background overhead when idle!)
  const needsClock =
    isRunning || (Boolean(sessionStartTime) && timerKind === "pomodoro" && timeLeft === 0);

  useEffect(() => {
    if (!needsClock) return;
    let disposed = false;

    const advance = () => {
      if (disposed) return;
      const current = useFocusStore.getState();
      if (
        !current.isRunning &&
        !(
          current.sessionStartTime &&
          current.timerKind === "pomodoro" &&
          current.timeLeft === 0
        )
      ) {
        return;
      }

      current.tick();
      const next = useFocusStore.getState();
      if (
        next.timerKind !== "pomodoro" ||
        next.timeLeft !== 0 ||
        !next.sessionStartTime
      ) {
        return;
      }

      const session = next.completeSession({
        completed: true,
        durationMinutes: next.totalTime / 60,
      });
      if (!session) return;

      ambientEngine.stop();
      ambientEngine.chime(next.soundMuted ? 0 : next.soundVolume);
      if (session.mode !== "focus") {
        next.skipToNext();
        if (next.autoStartFocus) next.startTimer();
      }
      if (
        typeof Notification !== "undefined" &&
        Notification.permission === "granted"
      ) {
        try {
          new Notification(
            session.mode === "focus"
              ? "Odak oturumun tamamlandı"
              : "Molan tamamlandı",
            {
              body: `${session.duration} dakika kaydedildi.`,
              icon: "/icon.svg",
            },
          );
        } catch {
          /* Android Chrome/PWA requires ServiceWorkerRegistration.showNotification */
        }
      }
    };

    advance();
    const interval = window.setInterval(advance, 1000);
    return () => {
      disposed = true;
      window.clearInterval(interval);
    };
  }, [needsClock]);

  // 3. Best-effort Screen Wake Lock on mobile while timer is running so OS does not suspend the tab
  useEffect(() => {
    if (!isRunning || typeof navigator === "undefined") return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
    };
    if (!nav.wakeLock) return;

    let cancelled = false;
    const acquire = async () => {
      if (cancelled || document.visibilityState !== "visible") return;
      try {
        wakeLockRef.current = await nav.wakeLock!.request("screen");
      } catch {
        /* ignore low-battery or unsupported wakeLock errors */
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void acquire();
    };

    void acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      const sentinel = wakeLockRef.current;
      wakeLockRef.current = null;
      if (sentinel && !sentinel.released) {
        void sentinel.release().catch(() => {});
      }
    };
  }, [isRunning]);

  // 4. Sync ambient audio only when actual sound levels/mute change (stable serialized key)
  const soundSignature = useMemo(() => {
    if (isPaused || soundMuted) return "muted";
    return `${soundVolume}:${Object.entries(soundVolumes)
      .filter(([, v]) => v > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join(",")}`;
  }, [isPaused, soundMuted, soundVolume, soundVolumes]);

  useEffect(() => {
    const s = useFocusStore.getState();
    ambientEngine.sync(
      s.isPaused || s.soundMuted ? {} : s.soundVolumes,
      s.soundVolume,
    );
  }, [soundSignature]);

  if (!ready) return null;
  return (
    <div className={styles.runtime}>
      {storageWarning && (
        <p className={styles.storageWarning} role="status">
          {storageWarning}
        </p>
      )}
      {sessionStartTime && (
        <aside
          className={styles.miniTimer}
          aria-label="Devam eden odak oturumu"
          data-focus-mini
        >
          <header>
            <span>
              <Timer aria-hidden />{" "}
              {isPaused
                ? "Duraklatıldı"
                : mode === "focus"
                  ? "Odak sürüyor"
                  : "Mola sürüyor"}
            </span>
            <Link href="/focus" aria-label="Odak ekranını büyüt">
              <Expand aria-hidden />
            </Link>
          </header>
          <div className={styles.miniBody}>
            <strong>{formatTimer(timeLeft)}</strong>
            <span>{currentNiyet || "Sakin bir mola"}</span>
          </div>
          <footer>
            <button
              onClick={() =>
                isRunning ? controls.pause() : void controls.start()
              }
            >
              <span>
                {isRunning ? <Pause aria-hidden /> : <Play aria-hidden />}
              </span>
              {isRunning ? "Duraklat" : "Devam et"}
            </button>
            <button
              aria-label="Küçük sayaçtan oturumu bitir"
              onClick={() => setConfirmStop(true)}
            >
              <Square aria-hidden />
            </button>
          </footer>
          {status && (
            <button className={styles.miniAudio} onClick={() => void enable()}>
              <Headphones aria-hidden /> Dinlemeyi aç
            </button>
          )}
          {confirmStop && (
            <div className={styles.miniConfirm}>
              <p>Pomodoro tamamlanmadı. Bitirirsen bu süre geçmişe kaydedilmeyecek.</p>
              <button onClick={() => setConfirmStop(false)}>Devam et</button>
              <button
                onClick={() => {
                  useFocusStore.getState().tick();
                  useFocusStore
                    .getState()
                    .completeSession({ completed: false });
                  ambientEngine.stop();
                  setConfirmStop(false);
                }}
              >
                Bitir ve sil
              </button>
            </div>
          )}
        </aside>
      )}
      <SessionComplete key={pendingCompletedId} />
    </div>
  );
}
