"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { QuizOption } from "@/lib/awareness";
import { AppIcon } from "@/components/ui/AppIcon";
import {
  loadMasteryState,
  recordQuestionOutcome,
  saveMasteryState,
} from "@/lib/adaptiveDeckEngine";
import { scoreEstimateAnswer } from "@/lib/vicdanQuestionBank";
import {
  DUEL_ESTIMATE_DURATION_MS,
  DUEL_QUESTION_COUNT,
  DUEL_QUESTION_DURATION_MS,
  DUEL_QUICK_MATCH_WAIT_MS,
  buildGhostTimeline,
  calculateDuelReward,
  calculateQuestionPoints,
  fetchCommunityDuelGhosts,
  generateDuelSeed,
  generateRoomCode,
  normalizeRoomCode,
  pickDuelQuestions,
  pickGhostOpponent,
  recordCommunityDuelGhost,
  type DuelAnswerRecord,
  type DuelGhostProfile,
  type DuelQuestion,
  type GhostQuestionEvent,
} from "@/lib/vicdanDuel";
import {
  connectDuelRoom,
  createEphemeralPlayerId,
  startQuickMatchmaking,
  type DuelParticipant,
  type DuelRoomHandle,
} from "@/lib/vicdanDuelRealtime";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

type Phase = "lobby" | "searching" | "hosting" | "joining" | "countdown" | "playing" | "finished";

const OPTIONS: QuizOption[] = ["A", "B", "C", "D"];

export default function BilgiDuellosuGame({
  playerName,
  rankLabel,
  userId,
  onComplete,
}: {
  playerName: string;
  rankLabel: string;
  userId?: string | null;
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const me = useMemo<DuelParticipant>(
    () => ({
      playerId: createEphemeralPlayerId(userId),
      displayName: playerName || "Oyuncu",
      rankLabel: rankLabel || "Tohum",
    }),
    [playerName, rankLabel, userId],
  );

  const [phase, setPhase] = useState<Phase>("lobby");
  const [joinCode, setJoinCode] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [searchLeftSec, setSearchLeftSec] = useState(Math.round(DUEL_QUICK_MATCH_WAIT_MS / 1000));

  const [isGhostMatch, setIsGhostMatch] = useState(false);
  const [remoteGhosts, setRemoteGhosts] = useState<DuelGhostProfile[]>([]);
  const [opponent, setOpponent] = useState<DuelParticipant | null>(null);
  const [opponentLeft, setOpponentLeft] = useState(false);
  const [opponentFinished, setOpponentFinished] = useState(false);

  const [questions, setQuestions] = useState<DuelQuestion[]>([]);
  const [countdownNum, setCountdownNum] = useState(3);
  const [qIndex, setQIndex] = useState(0);
  const [remainingMs, setRemainingMs] = useState(DUEL_QUESTION_DURATION_MS);
  const [selectedOpt, setSelectedOpt] = useState<QuizOption | null>(null);
  const [estimateDraft, setEstimateDraft] = useState<number>(0);
  const [estimateSubmitted, setEstimateSubmitted] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const [myScore, setMyScore] = useState(0);
  const [oppScore, setOppScore] = useState(0);
  const [myAnswers, setMyAnswers] = useState<DuelAnswerRecord[]>([]);
  const [oppResults, setOppResults] = useState<Array<boolean | null>>(
    () => Array(DUEL_QUESTION_COUNT).fill(null),
  );
  const [ghostTimeline, setGhostTimeline] = useState<GhostQuestionEvent[]>([]);
  const [rewardClaimed, setRewardClaimed] = useState(false);

  const roomRef = useRef<DuelRoomHandle | null>(null);
  const lobbyCancelRef = useRef<(() => void) | null>(null);
  const qStartRef = useRef<number>(0);

  const cleanupNetwork = useCallback(() => {
    lobbyCancelRef.current?.();
    lobbyCancelRef.current = null;
    roomRef.current?.disconnect();
    roomRef.current = null;
  }, []);

  useEffect(() => cleanupNetwork, [cleanupNetwork]);

  // Gerçek topluluk hayaletlerini arka planda ön-yükle (boş/offline ise yerleşik profiller çalışır)
  useEffect(() => {
    let active = true;
    void fetchCommunityDuelGhosts(userId).then((list) => {
      if (active && list.length > 0) setRemoteGhosts(list);
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const initQuestionState = useCallback((q: DuelQuestion | undefined) => {
    setSelectedOpt(null);
    setEstimateSubmitted(null);
    setTimedOut(false);
    if (q?.kind === "estimate") {
      setEstimateDraft(Math.round((q.minRange + q.maxRange) / 2));
      setRemainingMs(DUEL_ESTIMATE_DURATION_MS);
    } else {
      setRemainingMs(DUEL_QUESTION_DURATION_MS);
    }
    qStartRef.current = performance.now();
  }, []);

  const beginMatch = useCallback(
    (seed: number, opp: DuelParticipant, ghostMode: boolean) => {
      // Solo/Ghost maçta oyuncunun SRS & cooldown kaydını kullan (sıfır tekrar!);
      // Canlı 1v1 odada iki oyuncuya deterministik olarak aynı 5 soru gider.
      const mastery = ghostMode ? loadMasteryState() : undefined;
      const deck = pickDuelQuestions(seed, DUEL_QUESTION_COUNT, mastery, {
        includeEstimateFinale: true,
      });
      setQuestions(deck);
      setOpponent(opp);
      setIsGhostMatch(ghostMode);
      setOpponentLeft(false);
      setOpponentFinished(false);
      setMyScore(0);
      setOppScore(0);
      setMyAnswers([]);
      setOppResults(Array(deck.length).fill(null));
      setQIndex(0);
      setSelectedOpt(null);
      setEstimateSubmitted(null);
      setTimedOut(false);
      setRewardClaimed(false);

      if (ghostMode) {
        const ghostProf = pickGhostOpponent(seed, remoteGhosts);
        setOpponent({
          playerId: ghostProf.id,
          displayName: ghostProf.displayName,
          rankLabel: `${ghostProf.rankLabel} · ${remoteGhosts.length > 0 ? "Topluluk Kaydı" : "Kayıtlı Rakip"}`,
        });
        setGhostTimeline(buildGhostTimeline(deck, ghostProf, seed));
      } else {
        setGhostTimeline([]);
      }

      setCountdownNum(3);
      setPhase("countdown");
    },
    [remoteGhosts],
  );

  // 3-2-1 geri sayımı
  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdownNum <= 1) {
      const t = window.setTimeout(() => {
        initQuestionState(questions[0]);
        setPhase("playing");
      }, 650);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setCountdownNum((n) => n - 1), 700);
    return () => window.clearTimeout(t);
  }, [countdownNum, initQuestionState, phase, questions]);

  // Hızlı eşleşme arama geri sayımı
  useEffect(() => {
    if (phase !== "searching") return;
    const t = window.setInterval(() => {
      setSearchLeftSec((s) => Math.max(1, s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  // Hayalet rakibin ilgili sorudaki cevabını tetikle
  useEffect(() => {
    if (phase !== "playing" || !isGhostMatch) return;
    const ev = ghostTimeline[qIndex];
    if (!ev) return;
    const t = window.setTimeout(() => {
      setOppScore((s) => s + ev.points);
      setOppResults((prev) => {
        const next = [...prev];
        next[qIndex] = ev.correct;
        return next;
      });
      if (qIndex === questions.length - 1) setOpponentFinished(true);
    }, ev.delayMs);
    return () => window.clearTimeout(t);
  }, [ghostTimeline, isGhostMatch, phase, qIndex, questions.length]);

  const advanceOrFinish = useCallback(
    (finalScore: number, answers: DuelAnswerRecord[]) => {
      if (qIndex < questions.length - 1) {
        const nextIdx = qIndex + 1;
        setQIndex(nextIdx);
        initQuestionState(questions[nextIdx]);
        return;
      }

      const correctCount = answers.filter((a) => a.correct).length;
      if (roomRef.current) {
        void roomRef.current.sendFinish({ totalScore: finalScore, correctCount });
      }
      if (isGhostMatch) {
        const totalGhost = ghostTimeline.reduce((acc, g) => acc + g.points, 0);
        setOppScore(totalGhost);
        setOppResults(ghostTimeline.map((g) => g.correct));
        setOpponentFinished(true);
      }
      void recordCommunityDuelGhost({
        userId,
        displayName: me.displayName,
        rankLabel: me.rankLabel,
        answers,
        totalScore: finalScore,
      });
      setPhase("finished");
    },
    [ghostTimeline, initQuestionState, isGhostMatch, me.displayName, me.rankLabel, qIndex, questions, userId],
  );

  const currentQuestion = questions[qIndex];
  const currentDurationMs =
    currentQuestion?.kind === "estimate"
      ? DUEL_ESTIMATE_DURATION_MS
      : DUEL_QUESTION_DURATION_MS;
  const roundLocked = selectedOpt !== null || estimateSubmitted !== null || timedOut;

  // Soru geri sayım sayacı
  useEffect(() => {
    if (phase !== "playing" || roundLocked || !currentQuestion) return;
    const tick = window.setInterval(() => {
      const elapsed = performance.now() - qStartRef.current;
      const left = Math.max(0, currentDurationMs - elapsed);
      setRemainingMs(left);
      if (left <= 0) {
        window.clearInterval(tick);
        setTimedOut(true);
        const updatedMastery = recordQuestionOutcome(loadMasteryState(), currentQuestion.id, false);
        saveMasteryState(updatedMastery);

        const rec: DuelAnswerRecord = {
          questionIndex: qIndex,
          selectedOption: null,
          estimateGuess: null,
          correct: false,
          elapsedMs: currentDurationMs,
          points: 0,
        };
        const nextAnswers = [...myAnswers, rec];
        setMyAnswers(nextAnswers);
        if (roomRef.current) {
          void roomRef.current.sendAnswer({
            questionIndex: qIndex,
            correct: false,
            points: 0,
            totalScore: myScore,
          });
        }
        window.setTimeout(() => advanceOrFinish(myScore, nextAnswers), 1200);
      }
    }, 80);
    return () => window.clearInterval(tick);
  }, [advanceOrFinish, currentDurationMs, currentQuestion, myAnswers, myScore, phase, qIndex, roundLocked]);

  const attachRoom = useCallback(
    (code: string, role: "host" | "guest", seed?: number, knownOpponent?: DuelParticipant) => {
      roomRef.current?.disconnect();
      setRoomCode(code);
      roomRef.current = connectDuelRoom({
        roomCode: code,
        role,
        me,
        initialSeed: seed,
        knownOpponent,
        callbacks: {
          onStatusChange: (st, detail) => {
            if (st === "error") setStatusNote(detail || "Bağlantı hatası");
          },
          onMatchStart: (payload) => {
            const opp =
              payload.host.playerId === me.playerId ? payload.guest : payload.host;
            beginMatch(payload.seed, opp, false);
          },
          onOpponentAnswer: (ans) => {
            setOppScore(ans.totalScore);
            setOppResults((prev) => {
              const next = [...prev];
              next[ans.questionIndex] = ans.correct;
              return next;
            });
          },
          onOpponentFinish: (fin) => {
            setOppScore(fin.totalScore);
            setOpponentFinished(true);
          },
          onOpponentLeft: () => {
            setOpponentLeft(true);
            setOpponentFinished(true);
          },
          onRematchRequested: (newSeed) => {
            if (opponent) beginMatch(newSeed, opponent, false);
          },
        },
      });
    },
    [beginMatch, me, opponent],
  );

  const handleQuickMatch = () => {
    cleanupNetwork();
    setStatusNote("");
    setSearchLeftSec(Math.round(DUEL_QUICK_MATCH_WAIT_MS / 1000));
    setPhase("searching");

    lobbyCancelRef.current = startQuickMatchmaking({
      me,
      onMatched: (match) => {
        attachRoom(match.roomCode, match.role, match.seed, match.opponent);
      },
      onFallbackGhost: (seed) => {
        beginMatch(seed, { playerId: "ghost", displayName: "Rakip", rankLabel: "Fidan" }, true);
      },
    });
  };

  const handleHostRoom = () => {
    cleanupNetwork();
    setStatusNote("");
    const code = generateRoomCode();
    setPhase("hosting");
    attachRoom(code, "host", generateDuelSeed());
  };

  const handleJoinRoom = () => {
    const clean = normalizeRoomCode(joinCode);
    if (clean.length !== 4) {
      setStatusNote("4 haneli oda kodunu eksiksiz gir.");
      return;
    }
    cleanupNetwork();
    setStatusNote("");
    setPhase("joining");
    attachRoom(clean, "guest");
  };

  const handlePickOption = (opt: QuizOption) => {
    if (phase !== "playing" || roundLocked || !currentQuestion || currentQuestion.kind !== "mcq") return;

    const elapsedMs = Math.min(DUEL_QUESTION_DURATION_MS, Math.round(performance.now() - qStartRef.current));
    const leftMs = Math.max(0, DUEL_QUESTION_DURATION_MS - elapsedMs);
    const correct = opt === currentQuestion.correctOption;
    const points = calculateQuestionPoints(correct, leftMs);
    const nextTotal = myScore + points;

    saveMasteryState(recordQuestionOutcome(loadMasteryState(), currentQuestion.id, correct));

    setSelectedOpt(opt);
    setMyScore(nextTotal);
    const rec: DuelAnswerRecord = {
      questionIndex: qIndex,
      selectedOption: opt,
      correct,
      elapsedMs,
      points,
    };
    const nextAnswers = [...myAnswers, rec];
    setMyAnswers(nextAnswers);

    if (roomRef.current) {
      void roomRef.current.sendAnswer({
        questionIndex: qIndex,
        correct,
        points,
        totalScore: nextTotal,
      });
    }

    window.setTimeout(() => advanceOrFinish(nextTotal, nextAnswers), 1250);
  };

  const handleSubmitEstimate = () => {
    if (phase !== "playing" || roundLocked || !currentQuestion || currentQuestion.kind !== "estimate") return;

    const elapsedMs = Math.min(DUEL_ESTIMATE_DURATION_MS, Math.round(performance.now() - qStartRef.current));
    const leftMs = Math.max(0, DUEL_ESTIMATE_DURATION_MS - elapsedMs);
    const scored = scoreEstimateAnswer(estimateDraft, currentQuestion, leftMs);
    const nextTotal = myScore + scored.points;

    saveMasteryState(recordQuestionOutcome(loadMasteryState(), currentQuestion.id, scored.isClose));

    setEstimateSubmitted(estimateDraft);
    setMyScore(nextTotal);
    const rec: DuelAnswerRecord = {
      questionIndex: qIndex,
      selectedOption: null,
      estimateGuess: estimateDraft,
      correct: scored.isClose,
      elapsedMs,
      points: scored.points,
    };
    const nextAnswers = [...myAnswers, rec];
    setMyAnswers(nextAnswers);

    if (roomRef.current) {
      void roomRef.current.sendAnswer({
        questionIndex: qIndex,
        correct: scored.isClose,
        points: scored.points,
        totalScore: nextTotal,
      });
    }

    window.setTimeout(() => advanceOrFinish(nextTotal, nextAnswers), 2200);
  };

  const handleRematch = async () => {
    if (roomRef.current && opponent && !opponentLeft && !isGhostMatch) {
      const newSeed = await roomRef.current.requestRematch();
      beginMatch(newSeed, opponent, false);
    } else {
      beginMatch(generateDuelSeed(), opponent ?? me, true);
    }
  };

  const handleClaimReward = () => {
    if (rewardClaimed) return;
    setRewardClaimed(true);
    const reward = calculateDuelReward(myScore, oppScore);
    const correctCount = myAnswers.filter((a) => a.correct).length;
    cleanupNetwork();
    onComplete({
      rpEarned: reward.rpEarned,
      summary: `${reward.label}! Skor: ${myScore} – ${oppScore} (${correctCount}/${questions.length} isabet).`,
    });
  };

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setStatusNote("Oda kodu kopyalandı!");
    } catch {
      setStatusNote(`Kod: ${roomCode}`);
    }
  };

  // ═══ EKRAN 1: LOBİ ═══
  if (phase === "lobby") {
    return (
      <div className={styles.duelLobby}>
        <button type="button" className={styles.duelHeroBtn} onClick={handleQuickMatch}>
          <div>
            <strong>Hızlı 1v1 Eşleş · Tahmin Finalli</strong>
            <small>
              4 tekrarsız çoktan seçmeli + 5. turda Bil &amp; Fethet tarzı Yaklaşık Tahmin finali!
            </small>
          </div>
          <AppIcon name="swords" />
        </button>

        <div className={styles.duelRoomGrid}>
          <div className={styles.duelModeBox}>
            <h5>Arkadaşla Oda Kur</h5>
            <p>4 haneli özel kod oluştur, WhatsApp’tan arkadaşına at, canlı yarışın.</p>
            <button type="button" className={styles.primaryBtn} onClick={handleHostRoom}>
              <AppIcon name="plus" /> Oda Kur
            </button>
          </div>

          <div className={styles.duelModeBox}>
            <h5>Odaya Katıl</h5>
            <p>Arkadaşının paylaştığı 4 haneli oda kodunu girip hemen bağlan.</p>
            <div className={styles.duelJoinRow}>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="7429"
                value={joinCode}
                onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                className={styles.duelCodeInput}
                aria-label="4 haneli oda kodu"
              />
              <button
                type="button"
                className={styles.primaryBtn}
                disabled={joinCode.length !== 4}
                onClick={handleJoinRoom}
              >
                Katıl
              </button>
            </div>
          </div>
        </div>

        {statusNote && (
          <div className={styles.feedbackBox} role="status">
            {statusNote}
          </div>
        )}
      </div>
    );
  }

  // ═══ EKRAN 1B: ARAMA / ODA BEKLEME ═══
  if (phase === "searching" || phase === "hosting" || phase === "joining") {
    const waInvite = `https://wa.me/?text=${encodeURIComponent(
      `SAHİ World 1v1 Bilgi Düellosuna gel! Mazlum Coğrafyalar → Vicdan Yolu → Oda Kodu: ${roomCode}\n${typeof window !== "undefined" ? window.location.origin : "https://sahi.btugecerken.com"}`,
    )}`;

    return (
      <div className={styles.duelWaitCard}>
        {phase === "searching" && (
          <>
            <span className={styles.hudPill}>Canlı Lobi · {searchLeftSec} sn</span>
            <h4 style={{ margin: 0 }}>Rakip aranıyor...</h4>
            <p style={{ margin: 0, fontSize: "13px" }}>
              Başka bir oyuncu bağlanırsa canlı başlar; aksi halde topluluk kaydıyla anında
              düelloya girersin.
            </p>
          </>
        )}

        {phase === "hosting" && (
          <>
            <span className={styles.hudPill}>Özel Oda Hazır</span>
            <div className={styles.duelRoomCodeBig}>{roomCode}</div>
            <p style={{ margin: 0, fontSize: "13px" }}>
              Arkadaşın bu 4 haneli kodu girdiğinde düello otomatik başlayacak.
            </p>
            <div className={styles.actionRow} style={{ justifyContent: "center" }}>
              <button type="button" className={styles.primaryBtn} onClick={() => void copyRoomCode()}>
                <AppIcon name="copy" /> Kodu Kopyala
              </button>
              <a
                href={waInvite}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.secondaryBtn}
                style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}
              >
                <AppIcon name="brand-whatsapp" /> WhatsApp Davet
              </a>
            </div>
          </>
        )}

        {phase === "joining" && (
          <>
            <span className={styles.hudPill}>Oda #{roomCode}</span>
            <h4 style={{ margin: 0 }}>Odaya bağlanılıyor...</h4>
            <p style={{ margin: 0, fontSize: "13px" }}>
              Oda kurucusundan eşleşme sinyali bekleniyor.
            </p>
          </>
        )}

        {statusNote && <small style={{ color: "#0f766e", fontWeight: 700 }}>{statusNote}</small>}

        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => {
            cleanupNetwork();
            setPhase("lobby");
          }}
        >
          Vazgeç
        </button>
      </div>
    );
  }

  // ═══ EKRAN 2: GERİ SAYIM (3-2-1) ═══
  if (phase === "countdown") {
    return (
      <div className={styles.duelWaitCard}>
        <span className={styles.hudPill}>
          {isGhostMatch ? "Rakip Eşleşti" : `Canlı Oda #${roomCode}`}
        </span>
        <div className={styles.duelScoreboard} style={{ width: "100%" }}>
          <div className={styles.duelPlayerCol}>
            <span className={styles.duelPlayerName}>{me.displayName}</span>
            <small style={{ color: "rgba(255,255,255,0.7)", fontSize: "11px" }}>{me.rankLabel}</small>
          </div>
          <span className={styles.duelVsBadge}>VS</span>
          <div className={`${styles.duelPlayerCol} ${styles.duelPlayerColRight}`}>
            <span className={styles.duelPlayerName}>{opponent?.displayName ?? "Rakip"}</span>
            <small style={{ color: "rgba(255,255,255,0.7)", fontSize: "11px" }}>
              {opponent?.rankLabel ?? "Oyuncu"}
            </small>
          </div>
        </div>
        <div style={{ fontSize: "48px", fontWeight: 900, color: "#0d9488", lineHeight: 1.1 }}>
          {countdownNum}
        </div>
        <small>4 çoktan seçmeli + 5. tur Yaklaşık Tahmin Finali!</small>
      </div>
    );
  }

  // ═══ EKRAN 3: CANLI ARENA ═══
  if (phase === "playing" && currentQuestion) {
    const timerPct = Math.round((remainingMs / currentDurationMs) * 100);
    const timerColor = remainingMs < 3500 ? "#dc2626" : remainingMs < 6500 ? "#d97706" : "#0d9488";
    const ghostEst = isGhostMatch ? ghostTimeline[qIndex]?.estimateGuess : undefined;

    return (
      <div className={styles.wrap}>
        <div className={styles.duelScoreboard}>
          <div className={styles.duelPlayerCol}>
            <span className={styles.duelPlayerName}>{me.displayName}</span>
            <span className={styles.duelPlayerScore}>{myScore}</span>
            <div className={styles.duelDots}>
              {Array.from({ length: questions.length }, (_, i) => {
                const ans = myAnswers[i];
                const cls =
                  ans === undefined
                    ? styles.duelDot
                    : ans.correct
                      ? `${styles.duelDot} ${styles.duelDotHit}`
                      : `${styles.duelDot} ${styles.duelDotMiss}`;
                return <span key={i} className={cls} />;
              })}
            </div>
          </div>

          <span className={styles.duelVsBadge}>
            {qIndex + 1}/{questions.length}
          </span>

          <div className={`${styles.duelPlayerCol} ${styles.duelPlayerColRight}`}>
            <span className={styles.duelPlayerName}>{opponent?.displayName ?? "Rakip"}</span>
            <span className={styles.duelPlayerScore}>{oppScore}</span>
            <div className={styles.duelDots}>
              {oppResults.slice(0, questions.length).map((r, i) => {
                const cls =
                  r === null
                    ? styles.duelDot
                    : r
                      ? `${styles.duelDot} ${styles.duelDotHit}`
                      : `${styles.duelDot} ${styles.duelDotMiss}`;
                return <span key={i} className={cls} />;
              })}
            </div>
          </div>
        </div>

        {opponentLeft && (
          <small style={{ color: "#b45309", fontWeight: 700 }}>
            Rakip odadan ayrıldı — kalan soruları tamamlayıp XH ödülünü alabilirsin.
          </small>
        )}

        <div className={styles.hud} style={{ paddingBottom: "6px" }}>
          <span>
            {currentQuestion.regionLabel} · {currentQuestion.territoryLabel}
            {currentQuestion.kind === "estimate" ? " · 🎯 FİNAL TAHMİNİ" : ""}
            {currentQuestion.isReview ? " · ↻ Pekiştirme" : ""}
          </span>
          <span className={styles.hudPill}>{Math.ceil(remainingMs / 1000)} sn</span>
        </div>

        <div className={styles.duelTimerTrack}>
          <div
            className={styles.duelTimerFill}
            style={{ width: `${timerPct}%`, backgroundColor: timerColor }}
          />
        </div>

        <p className={styles.promptTitle}>{currentQuestion.questionText}</p>

        {currentQuestion.kind === "mcq" ? (
          <>
            <div className={styles.duelOptions}>
              {OPTIONS.map((opt) => {
                const revealed = selectedOpt !== null || timedOut;
                const isCorrect = revealed && opt === currentQuestion.correctOption;
                const isWrong = revealed && selectedOpt === opt && opt !== currentQuestion.correctOption;
                const cls = `${styles.duelOptBtn} ${isCorrect ? styles.choiceCorrect : ""} ${
                  isWrong ? styles.choiceWrong : ""
                }`;
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    disabled={revealed}
                    onClick={() => handlePickOption(opt)}
                  >
                    <span className={styles.duelOptKey}>{opt}</span>
                    <span>{currentQuestion.options[opt]}</span>
                  </button>
                );
              })}
            </div>

            {roundLocked && (
              <div className={styles.feedbackBox} role="status">
                <strong>
                  {timedOut
                    ? "Süre doldu!"
                    : selectedOpt === currentQuestion.correctOption
                      ? "Doğru!"
                      : `Doğru cevap: ${currentQuestion.correctOption}`}
                </strong>
                {currentQuestion.explanationText}
              </div>
            )}
          </>
        ) : (
          <div className={styles.estimatePanel}>
            <div className={styles.estimateDisplay}>
              <strong>{estimateDraft.toLocaleString("tr-TR")}</strong>
              <span>{currentQuestion.unit}</span>
            </div>

            <input
              type="range"
              min={currentQuestion.minRange}
              max={currentQuestion.maxRange}
              step={1}
              value={estimateDraft}
              disabled={roundLocked}
              aria-label="Sayısal tahmin kaydırıcısı"
              className={styles.estimateSlider}
              onChange={(e) => setEstimateDraft(Number(e.target.value))}
            />
            <div className={styles.estimateRangeLabels}>
              <span>{currentQuestion.minRange}</span>
              <span>En yakın tahmin en yüksek puanı alır!</span>
              <span>{currentQuestion.maxRange}</span>
            </div>

            {!roundLocked && (
              <>
                <div className={styles.estimateStepRow}>
                  {[-25, -5, -1, 1, 5, 25].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      className={styles.estimateStepBtn}
                      onClick={() =>
                        setEstimateDraft((v) =>
                          Math.max(
                            currentQuestion.minRange,
                            Math.min(currentQuestion.maxRange, v + delta),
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
                  onClick={handleSubmitEstimate}
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  <AppIcon name="target-arrow" /> Tahmini Kilitle ({estimateDraft} {currentQuestion.unit})
                </button>
              </>
            )}

            {roundLocked && (
              <div className={styles.feedbackBox} role="status">
                <strong>
                  Gerçek değer: {currentQuestion.correctValue} {currentQuestion.unit}
                  {estimateSubmitted !== null
                    ? ` · Senin tahminin: ${estimateSubmitted} (fark: ${Math.abs(estimateSubmitted - currentQuestion.correctValue)})`
                    : " · Süre doldu"}
                  {ghostEst !== undefined ? ` · Rakip: ${ghostEst}` : ""}
                </strong>
                {currentQuestion.explanationText}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ═══ EKRAN 4: MAÇ SONU ÖZETİ & RÖVANŞ ═══
  const reward = calculateDuelReward(myScore, oppScore);
  return (
    <div className={styles.wrap}>
      <div className={styles.duelScoreboard}>
        <div className={styles.duelPlayerCol}>
          <span className={styles.duelPlayerName}>{me.displayName}</span>
          <span className={styles.duelPlayerScore}>{myScore}</span>
        </div>
        <span className={styles.duelVsBadge}>+{reward.rpEarned} XH</span>
        <div className={`${styles.duelPlayerCol} ${styles.duelPlayerColRight}`}>
          <span className={styles.duelPlayerName}>{opponent?.displayName ?? "Rakip"}</span>
          <span className={styles.duelPlayerScore}>{oppScore}</span>
        </div>
      </div>

      <div style={{ textAlign: "center" }}>
        <h4 style={{ margin: "4px 0" }}>{reward.label}</h4>
        {!opponentFinished && !isGhostMatch && (
          <small style={{ color: "#0f766e", fontWeight: 700 }}>
            Rakip son sorularını tamamlıyor (skor canlı güncelleniyor)...
          </small>
        )}
      </div>

      <div className={styles.duelReviewList}>
        {questions.map((q, idx) => {
          const ans = myAnswers[idx];
          const truthLabel =
            q.kind === "estimate"
              ? `${q.correctValue} ${q.unit}`
              : `Doğru: ${q.correctOption}`;
          return (
            <div key={q.id} className={styles.duelReviewItem}>
              <strong>
                {idx + 1}. {q.questionText} ({ans?.correct ? "✓" : truthLabel})
              </strong>
              <div>{q.explanationText}</div>
              <a href={q.sourceUrl} target="_blank" rel="noopener noreferrer">
                {q.sourceName} ↗
              </a>
            </div>
          );
        })}
      </div>

      <div className={styles.actionRow}>
        <button type="button" className={styles.secondaryBtn} onClick={() => void handleRematch()}>
          Rövanş (Yeni Sorular)
        </button>
        <button type="button" className={styles.primaryBtn} onClick={handleClaimReward}>
          <AppIcon name="sparkles" /> Ödülü Al (+{reward.rpEarned} XH &amp; Story Kartı)
        </button>
      </div>
    </div>
  );
}
