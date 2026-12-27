"use client";

import { useEffect, useRef, useState } from "react";
import { useFocusStore } from "@/stores/focusStore";
import { useFocusDialog } from "@/hooks/useFocusDialog";
import { ensureUUID, useJourneyStore } from "@/store/useJourneyStore";
import { recordXpEvent } from "@/lib/xp";
import FocusCompletionScreen from "@/components/core/FocusCompletionScreen";

const FOCUS_BRIDGE_KEY = "sah-focus-xh-bridged-v1";

type BridgedMap = Record<string, { journeyId: string; xh: number }>;

function readBridgedMap(): BridgedMap {
  try {
    const raw = window.localStorage.getItem(FOCUS_BRIDGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as BridgedMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeBridgedMap(map: BridgedMap) {
  try {
    const entries = Object.entries(map).slice(-150);
    window.localStorage.setItem(FOCUS_BRIDGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    /* optional storage */
  }
}

export default function SessionComplete() {
  const session = useFocusStore((state) => state.pendingCompletedSession);
  const timerKind = useFocusStore((state) => state.timerKind);
  const currentRound = useFocusStore((state) => state.currentRound);
  const totalRounds = useFocusStore((state) => state.totalRounds);
  const totalXh = useJourneyStore((state) => state.xp);
  const saveShukurNote = useFocusStore((state) => state.saveShukurNote);
  const dismissCompletion = useFocusStore((state) => state.dismissCompletion);
  const skipToNext = useFocusStore((state) => state.skipToNext);
  const setMode = useFocusStore((state) => state.setMode);
  const setNiyet = useFocusStore((state) => state.setNiyet);
  const setTag = useFocusStore((state) => state.setTag);
  const startTimer = useFocusStore((state) => state.startTimer);
  const autoStartBreak = useFocusStore((state) => state.autoStartBreak);
  const [note, setNote] = useState(session?.shukurNote ?? "");
  const [logToDailyJournal, setLogToDailyJournal] = useState(false);
  const [autoStartIn, setAutoStartIn] = useState(6);
  const bridgedJourneyIdRef = useRef<string | null>(null);
  useFocusDialog(Boolean(session));

  const earnedXh = session
    ? Math.max(10, Math.min(240, Math.round(Math.max(1, session.duration) * 2)))
    : 0;

  // Tamamlanan odak oturumunu SAHİ Fidanı, Gelişim Raporları ve XH sistemine tekil olarak işle
  useEffect(() => {
    if (!session || !session.completed || session.mode !== "focus") return;
    const map = readBridgedMap();
    if (map[session.id]) {
      bridgedJourneyIdRef.current = map[session.id].journeyId;
      return;
    }
    const journeyId = ensureUUID();
    bridgedJourneyIdRef.current = journeyId;
    const durationSeconds = Math.max(60, Math.round(session.duration * 60));
    const taskTitle = session.niyet?.trim() || session.tags?.[0] || "Odak oturumu";

    const journey = useJourneyStore.getState();
    journey.addFocusSession({
      id: journeyId,
      taskLabel: taskTitle,
      intentionText: session.niyet?.trim() || undefined,
      timerType: timerKind === "stopwatch" ? "stopwatch" : "countdown",
      plannedDurationSeconds: durationSeconds,
      actualDurationSeconds: durationSeconds,
      startedAt: session.startTime,
      endedAt: session.endTime,
      completed: true,
      xpAwarded: earnedXh,
      interruptionCount: 0,
      totalAwaySeconds: 0,
    });
    journey.addXP(earnedXh);
    journey.updateStreak();
    journey.checkBadges();
    void recordXpEvent({
      sourceType: "focus",
      sourceId: journeyId,
      label: `🎯 Odak: ${taskTitle} (${Math.max(1, Math.round(session.duration))} dk)`,
      amount: earnedXh,
    });

    map[session.id] = { journeyId, xh: earnedXh };
    writeBridgedMap(map);
  }, [earnedXh, session, timerKind]);

  useEffect(() => {
    if (!session || !autoStartBreak) return;
    const countdown = window.setInterval(
      () => setAutoStartIn((value) => Math.max(0, value - 1)),
      1000,
    );
    const launch = window.setTimeout(() => {
      skipToNext();
      startTimer();
    }, 6000);
    return () => {
      window.clearInterval(countdown);
      window.clearTimeout(launch);
    };
  }, [autoStartBreak, session, skipToNext, startTimer]);

  if (!session) return null;

  const persistNote = () => {
    const clean = note.trim();
    saveShukurNote(session.id, clean);
    const jId = bridgedJourneyIdRef.current;
    if (jId) {
      const journey = useJourneyStore.getState();
      if (clean) {
        journey.updateFocusSessionReflection(jId, 5, clean);
      }
      if (logToDailyJournal || clean) {
        const mins = Math.max(1, Math.round(session.duration));
        const taskTitle = session.niyet?.trim() || "Odak oturumu";
        const journalLine = clean
          ? `🎯 ${mins} dk odak (${taskTitle}): ${clean}`
          : `🎯 ${mins} dk odak tamamlandı: ${taskTitle}`;
        if (logToDailyJournal) {
          journey.logFocusToJournal(jId, journalLine);
        }
      }
    }
  };

  return (
    <FocusCompletionScreen
      duration={Math.max(1, Math.round(session.duration))}
      autoStartBreak={autoStartBreak}
      autoStartIn={autoStartIn}
      earnedCoins={earnedXh}
      coins={totalXh}
      note={note}
      setNote={setNote}
      logToDailyJournal={logToDailyJournal}
      setLogToDailyJournal={setLogToDailyJournal}
      quoteSeed={session.endTime.length + session.duration}
      onBreak={() => {
        persistNote();
        skipToNext();
        startTimer();
      }}
      onNewSession={() => {
        persistNote();
        dismissCompletion();
        setMode("focus");
        setNiyet("");
        setTag("");
      }}
      onFinish={() => {
        persistNote();
        dismissCompletion();
        if (currentRound >= totalRounds) setMode("focus");
      }}
    />
  );
}
