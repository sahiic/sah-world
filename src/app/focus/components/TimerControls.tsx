"use client";

import { Check, Pause, Play, RotateCcw, SkipForward, Square } from "lucide-react";
import { useFocusStore } from "@/stores/focusStore";
import { useTimer } from "@/hooks/useTimer";
import { ambientEngine } from "@/lib/ambientEngine";
import styles from "../focus.module.css";

export default function TimerControls({
  onStart,
  simple = false,
}: {
  onStart: () => void;
  simple?: boolean;
}) {
  const isRunning = useFocusStore((state) => state.isRunning);
  const isPaused = useFocusStore((state) => state.isPaused);
  const sessionStartTime = useFocusStore((state) => state.sessionStartTime);
  const timerKind = useFocusStore((state) => state.timerKind);
  const timeLeft = useFocusStore((state) => state.timeLeft);
  const completeSession = useFocusStore((state) => state.completeSession);
  const { pause, reset, skip } = useTimer();

  const handlePrimary = () => {
    if (isRunning) {
      pause();
      return;
    }
    onStart();
  };

  const canCompleteStopwatch =
    Boolean(sessionStartTime) && timerKind === "stopwatch" && timeLeft >= 60;

  return (
    <div className={`focus-action-row ${styles.timerControls}`} aria-label="Zamanlayıcı kontrolleri">
      <button
        type="button"
        className={`focus-main-btn ${styles.primaryControl}`}
        onClick={handlePrimary}
        aria-label={isRunning ? "Zamanlayıcıyı duraklat" : "Zamanlayıcıyı başlat"}
      >
        {isRunning ? <Pause aria-hidden /> : <Play aria-hidden />}
        <span>{isRunning ? "Duraklat" : isPaused ? "Devam Et" : "Başla"}</span>
      </button>

      {canCompleteStopwatch && (
        <button
          type="button"
          className={`focus-secondary-btn ${styles.roundControl} ${styles.completeControl}`}
          onClick={() => {
            useFocusStore.getState().tick();
            const saved = completeSession({ completed: true });
            if (saved) {
              ambientEngine.stop();
              ambientEngine.chime(
                useFocusStore.getState().soundMuted ? 0 : useFocusStore.getState().soundVolume,
              );
            }
          }}
          aria-label="Serbest oturumu tamamla ve kaydet"
          title="Tamamla ve kaydet"
        >
          <Check aria-hidden />
        </button>
      )}

      {!simple && (
        <button
          type="button"
          className={`focus-secondary-btn ${styles.roundControl}`}
          onClick={() => {
            if (
              !sessionStartTime ||
              window.confirm("Süreyi kaydetmeden bu oturumu sıfırlamak istiyor musun?")
            ) {
              reset();
            }
          }}
          aria-label="Zamanlayıcıyı sıfırla"
          title="Sıfırla (R)"
        >
          <RotateCcw aria-hidden />
        </button>
      )}

      {sessionStartTime ? (
        <button
          type="button"
          className={`focus-secondary-btn ${styles.roundControl} ${styles.dangerControl}`}
          onClick={() => {
            if (
              window.confirm(
                "Oturum tamamlanmadı. Bitirirsen bu süre geçmişe kaydedilmeyecek. Bitirmek istiyor musun?",
              )
            ) {
              useFocusStore.getState().tick();
              completeSession({ completed: false });
              ambientEngine.stop();
            }
          }}
          aria-label="Oturumu bitir ve süreyi sil"
          title="Bitir ve süreyi sil"
        >
          <Square aria-hidden />
        </button>
      ) : !simple && timerKind === "pomodoro" ? (
        <button
          type="button"
          className={`focus-secondary-btn ${styles.roundControl}`}
          onClick={skip}
          aria-label="Sonraki oturum türüne geç"
          title="Sonraki aşamaya geç"
        >
          <SkipForward aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
