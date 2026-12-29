"use client";

import { useMemo, useRef, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import {
  createSeededRng,
  loadMasteryState,
  recordQuestionOutcome,
  saveMasteryState,
} from "@/lib/adaptiveDeckEngine";
import {
  fetchCommunityDuelGhosts,
  generateDuelSeed,
  generateRoomCode,
  normalizeRoomCode,
  pickGhostOpponent,
  recordCommunityDuelGhost,
  type DuelAnswerRecord,
  type DuelGhostProfile,
} from "@/lib/vicdanDuel";
import {
  connectDuelRoom,
  createEphemeralPlayerId,
  type DuelRoomHandle,
} from "@/lib/vicdanDuelRealtime";
import {
  calculateMapDuelTotals,
  createInitialMapBoard,
  MAP_DUEL_NODES,
  MAP_DUEL_TOTAL_EXPANSION_TURNS,
  pickMapDuelEstimate,
  pickMapDuelTerritoryMcq,
  resolveBorderClash,
  resolveClosestEstimate,
  simulateGhostEstimateGuess,
  type MapDuelNode,
  type MapDuelPhase,
  type MapOwner,
} from "@/lib/vicdanMapDuel";
import type { EstimateQuestion, McqQuestion, TerritoryId } from "@/lib/vicdanQuestionBank";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import atlasStyles from "./HafizaAtlasi.module.css";
import gameStyles from "./Games.module.css";

export default function HaritaDuellosuGame({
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
  const [phase, setPhase] = useState<MapDuelPhase>("lobby");
  const [seed, setSeed] = useState(() => generateDuelSeed());
  const [opponent, setOpponent] = useState<DuelGhostProfile>(() =>
    pickGhostOpponent(generateDuelSeed()),
  );
  const [roomInput, setRoomInput] = useState("");
  const [roomStatus, setRoomStatus] = useState<string | null>(null);
  const roomRef = useRef<DuelRoomHandle | null>(null);

  // Harita durumu
  const [board, setBoard] = useState<Record<TerritoryId, MapOwner>>(createInitialMapBoard);
  const [myBonus, setMyBonus] = useState(0);
  const [oppBonus, setOppBonus] = useState(0);
  const [turn, setTurn] = useState(1);
  const [starterPicksLeft, setStarterPicksLeft] = useState(0);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [statusBanner, setStatusBanner] = useState<string>(
    "Açılış tahminini en yakın yapan haritada 2 başlangıç şehri seçer!",
  );
  const [answerLog, setAnswerLog] = useState<DuelAnswerRecord[]>([]);

  // Aktif soru durumu (Açılış / Şehir MCQ / Sınır Tie-Breaker / Merkez Kale)
  const [activeEstimate, setActiveEstimate] = useState<EstimateQuestion | null>(null);
  const [estDraft, setEstDraft] = useState<number | null>(null);
  const [estResult, setEstResult] = useState<{
    myGuess: number;
    oppGuess: number;
    winner: "me" | "opp" | "draw";
    context: "opening" | "tiebreaker" | "citadel";
  } | null>(null);

  const [targetNode, setTargetNode] = useState<MapDuelNode | null>(null);
  const [activeMcq, setActiveMcq] = useState<McqQuestion | null>(null);
  const [mcqChoice, setMcqChoice] = useState<number | null>(null);
  const [clashFeedback, setClashFeedback] = useState<string | null>(null);

  const totals = useMemo(
    () => calculateMapDuelTotals(board, myBonus, oppBonus),
    [board, myBonus, oppBonus],
  );

  // Harita kenarları
  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ a: MapDuelNode; b: MapDuelNode }> = [];
    for (const n of MAP_DUEL_NODES) {
      for (const nId of n.neighbors) {
        const target = MAP_DUEL_NODES.find((t) => t.id === nId);
        if (!target) continue;
        const key = [n.id, target.id].sort().join("|");
        if (seen.has(key)) continue;
        seen.add(key);
        list.push({ a: n, b: target });
      }
    }
    return list;
  }, []);

  const launchMatch = async (matchSeed: number, customOpp?: DuelGhostProfile) => {
    setSeed(matchSeed);
    let opp = customOpp;
    if (!opp) {
      const community = await fetchCommunityDuelGhosts(userId);
      opp = pickGhostOpponent(matchSeed, community);
    }
    setOpponent(opp);
    setBoard(createInitialMapBoard());
    setMyBonus(0);
    setOppBonus(0);
    setTurn(1);
    setUsedIds([]);
    setAnswerLog([]);
    setTargetNode(null);
    setActiveMcq(null);
    setMcqChoice(null);
    setClashFeedback(null);

    const openingQ = pickMapDuelEstimate(matchSeed);
    setActiveEstimate(openingQ);
    setEstDraft(Math.round((openingQ.minRange + openingQ.maxRange) / 2));
    setEstResult(null);
    setUsedIds([openingQ.id]);
    setStatusBanner("Faz 1 · Açılış Tahmini: Hedefe daha yakın olan 2 şehir seçer!");
    setPhase("opening");
  };

  const startFriendRoom = (role: "host" | "guest") => {
    const code = role === "host" ? generateRoomCode() : normalizeRoomCode(roomInput);
    if (code.length < 4) {
      setRoomStatus("4 haneli oda kodunu gir.");
      return;
    }
    roomRef.current?.disconnect();
    setRoomStatus(
      role === "host"
        ? `Oda ${code} açıldı — arkadaşın katıldığında maç otomatik başlayacak.`
        : `Oda ${code} aranıyor...`,
    );
    const me = {
      playerId: createEphemeralPlayerId(userId),
      displayName: playerName,
      rankLabel,
    };
    roomRef.current = connectDuelRoom({
      roomCode: code,
      role,
      me,
      callbacks: {
        onStatusChange: (st, detail) => {
          if (st === "error") setRoomStatus(detail || "Bağlantı hatası — Hızlı Düello ile başlayabilirsin.");
        },
        onMatchStart: (payload) => {
          const other = payload.host.playerId === me.playerId ? payload.guest : payload.host;
          setRoomStatus(null);
          void launchMatch(payload.seed, {
            id: other.playerId,
            displayName: other.displayName,
            rankLabel: other.rankLabel,
            accuracy: 0.78,
            avgResponseMs: 4600,
          });
        },
        onOpponentAnswer: () => {},
        onOpponentFinish: () => {},
        onOpponentLeft: () => setStatusBanner("Rakip odadan ayrıldı — harita maçı devam ediyor."),
      },
    });
  };

  const applyOpponentAutoTurn = (
    currentBoard: Record<TerritoryId, MapOwner>,
    turnIdx: number,
  ): { nextBoard: Record<TerritoryId, MapOwner>; msg: string } => {
    const rng = createSeededRng(seed + turnIdx * 7919);
    const empties = MAP_DUEL_NODES.filter((n) => !n.isCitadel && currentBoard[n.id] === "none");
    const myOwned = MAP_DUEL_NODES.filter((n) => !n.isCitadel && currentBoard[n.id] === "me");
    const copy = { ...currentBoard };

    if (empties.length > 0) {
      const pick = empties[Math.floor(rng() * empties.length)];
      if (rng() < opponent.accuracy) {
        copy[pick.id] = "opp";
        return {
          nextBoard: copy,
          msg: `${opponent.displayName}, ${pick.name} şehrini aydınlattı (+${pick.basePoints}).`,
        };
      }
      return {
        nextBoard: copy,
        msg: `${opponent.displayName}, ${pick.name} sorusunda yanıldı — şehir boş kaldı!`,
      };
    }

    if (myOwned.length > 0 && rng() < opponent.accuracy * 0.55) {
      const pick = myOwned[Math.floor(rng() * myOwned.length)];
      copy[pick.id] = "opp";
      return {
        nextBoard: copy,
        msg: `${opponent.displayName} sınır çatışmasında ${pick.name} şehrini çevirdi!`,
      };
    }

    return {
      nextBoard: copy,
      msg: `${opponent.displayName} hamlesinde puan çıkaramadı — sıra sende!`,
    };
  };

  const submitEstimate = () => {
    if (!activeEstimate || estResult) return;
    const guess = estDraft ?? Math.round((activeEstimate.minRange + activeEstimate.maxRange) / 2);
    const context: "opening" | "tiebreaker" | "citadel" =
      phase === "opening" ? "opening" : phase === "citadel" ? "citadel" : "tiebreaker";
    const oppGuess = simulateGhostEstimateGuess(
      activeEstimate,
      opponent.accuracy,
      seed + turn * 313 + (context === "citadel" ? 999 : 11),
    );
    const resolved = resolveClosestEstimate(guess, oppGuess, activeEstimate.correctValue);

    const won = resolved.winner === "me" || resolved.winner === "draw";
    saveMasteryState(recordQuestionOutcome(loadMasteryState(), activeEstimate.id, won));
    setAnswerLog((prev) => [
      ...prev,
      {
        questionIndex: prev.length,
        selectedOption: null,
        estimateGuess: guess,
        correct: won,
        elapsedMs: 5200,
        points: won ? 200 : 80,
      },
    ]);

    setEstResult({ myGuess: guess, oppGuess, winner: resolved.winner, context });
  };

  const proceedAfterEstimate = () => {
    if (!estResult) return;

    if (estResult.context === "opening") {
      const myPicks = estResult.winner === "opp" ? 1 : 2;
      const oppPicks = estResult.winner === "opp" ? 2 : 1;
      const nextBoard = { ...board };
      const availableForOpp = MAP_DUEL_NODES.filter((n) => !n.isCitadel && nextBoard[n.id] === "none");
      const rng = createSeededRng(seed ^ 0x5512);
      for (let i = 0; i < oppPicks && availableForOpp.length > 0; i++) {
        const idx = Math.floor(rng() * availableForOpp.length);
        const chosen = availableForOpp.splice(idx, 1)[0];
        nextBoard[chosen.id] = "opp";
      }
      setBoard(nextBoard);
      setStarterPicksLeft(myPicks);
      setActiveEstimate(null);
      setEstResult(null);
      setPhase("pick_starter");
      setStatusBanner(
        `Haritada boş ${myPicks} şehre dokunarak başlangıç bölgelerini seç!`,
      );
      return;
    }

    if (estResult.context === "tiebreaker" && targetNode) {
      const nextBoard = { ...board };
      let msg = "";
      if (estResult.winner === "me" || estResult.winner === "draw") {
        nextBoard[targetNode.id] = "me";
        setMyBonus((b) => b + 150);
        msg = `Eşitlik bozucuyu kazandın! ${targetNode.name} artık sende (+350).`;
      } else {
        setOppBonus((b) => b + 80);
        msg = `${opponent.displayName} eşitlik bozucuda daha yakındı ve ${targetNode.name}’i korudu.`;
      }
      finishExpansionTurn(nextBoard, msg);
      return;
    }

    if (estResult.context === "citadel") {
      const nextBoard = { ...board };
      if (estResult.winner === "me" || estResult.winner === "draw") {
        nextBoard["ps-kudus"] = "me";
        setStatusBanner("♛ Merkez Kale Kudüs’ü aydınlattın (+450)!");
      } else {
        nextBoard["ps-kudus"] = "opp";
        setStatusBanner(`${opponent.displayName} Merkez Kale Kudüs’te daha yakındı (+450).`);
      }
      setBoard(nextBoard);
      setActiveEstimate(null);
      setEstResult(null);
      setPhase("finished");

      const finalTotals = calculateMapDuelTotals(nextBoard, myBonus, oppBonus);
      void recordCommunityDuelGhost({
        userId,
        displayName: playerName,
        rankLabel,
        answers: answerLog,
        totalScore: finalTotals.myPoints,
      });
      roomRef.current?.disconnect();
    }
  };

  const finishExpansionTurn = (
    updatedBoard: Record<TerritoryId, MapOwner>,
    playerMsg: string,
  ) => {
    const oppTurn = applyOpponentAutoTurn(updatedBoard, turn);
    setBoard(oppTurn.nextBoard);
    setTargetNode(null);
    setActiveMcq(null);
    setMcqChoice(null);
    setActiveEstimate(null);
    setEstResult(null);
    setClashFeedback(null);

    if (turn >= MAP_DUEL_TOTAL_EXPANSION_TURNS) {
      // Faz 3: Merkez Kale Finali (Kudüs!)
      const citadelQ = pickMapDuelEstimate(seed ^ 0x77cc, usedIds);
      setUsedIds((prev) => [...prev, citadelQ.id]);
      setActiveEstimate(citadelQ);
      setEstDraft(Math.round((citadelQ.minRange + citadelQ.maxRange) / 2));
      setEstResult(null);
      setPhase("citadel");
      setStatusBanner(
        `♛ FİNAL: Merkez Kale Kudüs (+450 puan)! ${oppTurn.msg}`,
      );
      return;
    }

    setTurn((t) => t + 1);
    setStatusBanner(`${playerMsg} ${oppTurn.msg}`);
  };

  const handleNodeTap = (node: MapDuelNode) => {
    if (phase === "pick_starter") {
      if (node.isCitadel || board[node.id] !== "none") return;
      const nextBoard = { ...board, [node.id]: "me" as MapOwner };
      setBoard(nextBoard);
      const remaining = starterPicksLeft - 1;
      setStarterPicksLeft(remaining);
      if (remaining <= 0) {
        setPhase("expansion");
        setStatusBanner(
          "Faz 2 · Harita Kapışması (Tur 1/4): Boş bir şehre veya rakibinin şehrine dokun!",
        );
      } else {
        setStatusBanner(`${node.name} seçildi! 1 başlangıç şehri daha seç.`);
      }
      return;
    }

    if (phase === "expansion" && !activeMcq && !activeEstimate) {
      if (node.isCitadel || board[node.id] === "me") return;
      const q = pickMapDuelTerritoryMcq(node.id, seed + turn * 97, usedIds);
      setUsedIds((prev) => [...prev, q.id]);
      setTargetNode(node);
      setActiveMcq(q);
      setMcqChoice(null);
      setClashFeedback(null);
    }
  };

  const handleMcqAnswer = (idx: number) => {
    if (!activeMcq || !targetNode || mcqChoice !== null) return;
    setMcqChoice(idx);
    const myCorrect = idx === activeMcq.correctIndex;
    saveMasteryState(recordQuestionOutcome(loadMasteryState(), activeMcq.id, myCorrect));
    setAnswerLog((prev) => [
      ...prev,
      {
        questionIndex: prev.length,
        selectedOption: (["A", "B", "C", "D"] as const)[idx],
        correct: myCorrect,
        elapsedMs: 4500,
        points: myCorrect ? 200 : 0,
      },
    ]);

    const targetOwner = board[targetNode.id];
    const rng = createSeededRng(seed + turn * 419);
    const oppCorrect = targetOwner === "opp" ? rng() < opponent.accuracy : false;

    const res = resolveBorderClash({ targetOwner, myCorrect, oppCorrect });
    if (res.needsTieBreaker) {
      setClashFeedback(
        `⚔️ İkiniz de doğru bildiniz! ${targetNode.name} için Yaklaşık Tahmin eşitlik bozucusu başlıyor!`,
      );
      return;
    }

    if (res.myBonus > 0) setMyBonus((b) => b + res.myBonus);
    if (res.oppBonus > 0) setOppBonus((b) => b + res.oppBonus);

    if (targetOwner === "none") {
      setClashFeedback(
        myCorrect
          ? `✓ ${targetNode.name} aydınlandı (+${targetNode.basePoints + res.myBonus} puan)!`
          : `Yanlış cevap — ${targetNode.name} henüz gölgede kaldı.`,
      );
    } else if (res.newOwner === "me") {
      setClashFeedback(
        `⚔️ Sınır Çatışması Zaferi! ${targetNode.name} şehrini rakibinden aldın (+${targetNode.basePoints + res.myBonus})!`,
      );
    } else {
      setClashFeedback(
        `${opponent.displayName} ${targetNode.name} şehrini başarıyla savundu.`,
      );
    }
  };

  const continueAfterMcq = () => {
    if (!activeMcq || !targetNode || mcqChoice === null) return;
    const targetOwner = board[targetNode.id];
    const myCorrect = mcqChoice === activeMcq.correctIndex;
    const rng = createSeededRng(seed + turn * 419);
    const oppCorrect = targetOwner === "opp" ? rng() < opponent.accuracy : false;
    const res = resolveBorderClash({ targetOwner, myCorrect, oppCorrect });

    if (res.needsTieBreaker) {
      const tbQ = pickMapDuelEstimate(seed + turn * 613, usedIds);
      setUsedIds((prev) => [...prev, tbQ.id]);
      setActiveMcq(null);
      setMcqChoice(null);
      setActiveEstimate(tbQ);
      setEstDraft(Math.round((tbQ.minRange + tbQ.maxRange) / 2));
      setEstResult(null);
      return;
    }

    const nextBoard = { ...board, [targetNode.id]: res.newOwner };
    finishExpansionTurn(nextBoard, clashFeedback || "");
  };

  // ═══ LOBİ EKRANI ═══
  if (phase === "lobby") {
    return (
      <div className={atlasStyles.atlasWrap}>
        <div className={atlasStyles.cityCard}>
          <div className={atlasStyles.cityCardHead}>
            <div>
              <h4 className={atlasStyles.cityName}>
                <AppIcon name="swords" /> 1v1 Harita Düellosu (Bil &amp; İhya Et)
              </h4>
              <div className={atlasStyles.citySub}>
                9 şehirlik ortak haritada 3 fazlı stratejik yarış: Açılış Tahmini → Sınır Çatışmaları → ♛ Kudüs Finali!
              </div>
            </div>
          </div>

          <div className={atlasStyles.fogNotice}>
            <strong>Nasıl Oynanır?</strong>
            <br />• <strong>Faz 1 (Açılış):</strong> Yaklaşık Tahmin’de hedefe yakın olan 2 başlangıç şehri seçer.
            <br />• <strong>Faz 2 (4 Tur):</strong> Boş şehirleri aydınlat (+200) ya da rakibin şehrine <strong>Sınır Çatışması</strong> aç (+350, beraberlikte Tahmin Tie-Breaker!).
            <br />• <strong>Faz 3 (Final):</strong> Merkez Kale <strong>♛ Kudüs (+450)</strong> için son tahmin düellosu!
          </div>

          <button
            type="button"
            className={atlasStyles.primaryActionBtn}
            onClick={() => void launchMatch(generateDuelSeed())}
          >
            <AppIcon name="bolt" /> Hızlı Harita Düellosuna Başla
          </button>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className={atlasStyles.secondaryActionBtn}
              onClick={() => startFriendRoom("host")}
            >
              <AppIcon name="key" /> Arkadaş Odası Aç
            </button>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={roomInput}
              onChange={(e) => setRoomInput(normalizeRoomCode(e.target.value))}
              placeholder="4 haneli kod"
              aria-label="4 haneli oda kodu"
              style={{
                minHeight: 44,
                width: 120,
                padding: "0 12px",
                borderRadius: 12,
                border: "1px solid rgba(15,23,42,0.2)",
                fontWeight: 800,
                textAlign: "center",
              }}
            />
            <button
              type="button"
              className={atlasStyles.secondaryActionBtn}
              onClick={() => startFriendRoom("guest")}
            >
              Odaya Katıl
            </button>
          </div>
          {roomStatus && <div className={atlasStyles.clashBanner}>{roomStatus}</div>}
        </div>
      </div>
    );
  }

  const estValue =
    activeEstimate
      ? (estDraft ?? Math.round((activeEstimate.minRange + activeEstimate.maxRange) / 2))
      : 0;

  return (
    <div className={atlasStyles.atlasWrap}>
      {/* CANLI SKOR & FAZ ŞERİDİ */}
      <div className={atlasStyles.duelScoreBar}>
        <div className={atlasStyles.duelSide}>
          <span className={atlasStyles.duelSideName}>{playerName.split(/\s+/)[0]} (Sen)</span>
          <span className={atlasStyles.duelSidePts}>{totals.myPoints}</span>
          <span className={atlasStyles.duelSideCities}>{totals.myCities} şehir</span>
        </div>
        <span className={atlasStyles.duelPhasePill}>
          {phase === "opening"
            ? "FAZ 1 · AÇILIŞ"
            : phase === "pick_starter"
              ? `SEÇİM (${starterPicksLeft})`
              : phase === "expansion"
                ? `TUR ${turn}/${MAP_DUEL_TOTAL_EXPANSION_TURNS}`
                : phase === "citadel"
                  ? "♛ KALE FİNALİ"
                  : "MAÇ BİTTİ"}
        </span>
        <div className={`${atlasStyles.duelSide} ${atlasStyles.duelSideRight}`}>
          <span className={atlasStyles.duelSideName}>{opponent.displayName}</span>
          <span className={atlasStyles.duelSidePts}>{totals.oppPoints}</span>
          <span className={atlasStyles.duelSideCities}>{totals.oppCities} şehir</span>
        </div>
      </div>

      <div className={atlasStyles.clashBanner}>{statusBanner}</div>

      {/* 9 ŞEHİRLİK PAYLAŞIMLI HARİTA */}
      <div className={atlasStyles.mapStage}>
        <svg
          className={atlasStyles.mapSvg}
          viewBox="0 0 420 265"
          role="img"
          aria-label="1v1 Harita Düellosu 9 Şehir Haritası"
        >
          {edges.map((e) => (
            <line
              key={`${e.a.id}-${e.b.id}`}
              x1={e.a.x}
              y1={e.a.y}
              x2={e.b.x}
              y2={e.b.y}
              className={atlasStyles.routeLineDuel}
            />
          ))}

          {MAP_DUEL_NODES.map((node) => {
            const owner = board[node.id];
            const canPick =
              (phase === "pick_starter" && !node.isCitadel && owner === "none") ||
              (phase === "expansion" &&
                !activeMcq &&
                !activeEstimate &&
                !node.isCitadel &&
                owner !== "me");
            const r = node.isCitadel ? 19 : 14;
            const ownerClass =
              owner === "me"
                ? atlasStyles.nodeOwnerMe
                : owner === "opp"
                  ? atlasStyles.nodeOwnerOpp
                  : atlasStyles.nodeOwnerNone;

            return (
              <g
                key={node.id}
                className={atlasStyles.nodeGroup}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => canPick && handleNodeTap(node)}
                role="button"
                tabIndex={canPick ? 0 : -1}
                aria-label={`${node.name} (${owner === "me" ? "Senin" : owner === "opp" ? "Rakibin" : "Boş"})`}
                onKeyDown={(e) => {
                  if (canPick && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    handleNodeTap(node);
                  }
                }}
              >
                <circle r={24} fill="transparent" />
                {canPick && <circle r={r + 4} className={atlasStyles.nodePulse} />}
                <circle
                  r={r}
                  className={`${ownerClass} ${node.isCitadel ? atlasStyles.nodeOwnerCitadel : ""}`}
                />
                <text
                  y={4}
                  textAnchor="middle"
                  fontSize={node.isCitadel ? 13 : 10}
                  fontWeight={800}
                  className={owner === "none" ? atlasStyles.nodeGlyph : atlasStyles.nodeGlyphLight}
                >
                  {node.isCitadel ? "♛" : owner === "me" ? "★" : owner === "opp" ? "⚔" : "+"}
                </text>
                <text y={r + 13} className={atlasStyles.nodeLabel}>
                  {node.name}
                </text>
              </g>
            );
          })}
        </svg>

        <div className={atlasStyles.mapLegend}>
          <span className={atlasStyles.legendItem}>
            <i className={atlasStyles.legendDot} style={{ background: "#059669" }} /> Sen
          </span>
          <span className={atlasStyles.legendItem}>
            <i className={atlasStyles.legendDot} style={{ background: "#d97706" }} /> {opponent.displayName}
          </span>
          <span className={atlasStyles.legendItem}>
            <i className={atlasStyles.legendDot} style={{ background: "#94a3b8" }} /> Boş (+200)
          </span>
          <span className={atlasStyles.legendItem}>♛ Kudüs Finali (+450)</span>
        </div>
      </div>

      {/* AKTİF YAKLAŞIK TAHMİN PANELİ (Açılış / Tie-Breaker / Merkez Kale) */}
      {activeEstimate && (
        <div className={atlasStyles.questionCardBox}>
          <div className={gameStyles.hud}>
            <span className={gameStyles.hudPill}>
              {phase === "opening"
                ? "🎯 Faz 1 · Açılış Tahmini"
                : phase === "citadel"
                  ? "♛ Merkez Kale Finali (+450)"
                  : `⚔️ ${targetNode?.name} Eşitlik Bozucu`}
            </span>
          </div>
          <p className={gameStyles.promptTitle}>{activeEstimate.prompt}</p>

          <div className={gameStyles.estimatePanel}>
            <div className={gameStyles.estimateDisplay}>
              <strong>{estValue.toLocaleString("tr-TR")}</strong>
              <span>{activeEstimate.unit}</span>
            </div>
            <input
              type="range"
              className={gameStyles.estimateSlider}
              min={activeEstimate.minRange}
              max={activeEstimate.maxRange}
              step={Math.max(1, Math.round((activeEstimate.maxRange - activeEstimate.minRange) / 100))}
              value={estValue}
              disabled={Boolean(estResult)}
              onChange={(e) => setEstDraft(Number(e.target.value))}
              aria-label="Harita Düellosu tahmin kaydırıcısı"
            />
            {!estResult ? (
              <>
                <div className={gameStyles.estimateStepRow}>
                  {[-25, -5, -1, 1, 5, 25].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      className={gameStyles.estimateStepBtn}
                      onClick={() =>
                        setEstDraft(
                          Math.max(
                            activeEstimate.minRange,
                            Math.min(activeEstimate.maxRange, estValue + delta),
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
                  className={atlasStyles.primaryActionBtn}
                  onClick={submitEstimate}
                >
                  <AppIcon name="target" /> Tahmini Kilitle
                </button>
              </>
            ) : (
              <div className={gameStyles.feedbackBox}>
                <strong>
                  Gerçek değer: {activeEstimate.correctValue.toLocaleString("tr-TR")}{" "}
                  {activeEstimate.unit}
                </strong>
                <br />
                Sen: <strong>{estResult.myGuess.toLocaleString("tr-TR")}</strong> ·{" "}
                {opponent.displayName}: <strong>{estResult.oppGuess.toLocaleString("tr-TR")}</strong>
                <br />
                <span>
                  {estResult.winner === "me"
                    ? "🏆 Sen daha yakınsın!"
                    : estResult.winner === "draw"
                      ? "🤝 Tam eşitlik — avantaj sende!"
                      : `Rakip (${opponent.displayName}) daha yakındı.`}
                </span>
                <p style={{ margin: "6px 0 10px" }}>{activeEstimate.explanation}</p>
                <button
                  type="button"
                  className={atlasStyles.primaryActionBtn}
                  onClick={proceedAfterEstimate}
                >
                  Devam Et →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AKTİF ŞEHİR MCQ PANELİ */}
      {activeMcq && targetNode && (
        <div className={atlasStyles.questionCardBox}>
          <div className={gameStyles.hud}>
            <span className={gameStyles.hudPill}>
              {board[targetNode.id] === "opp"
                ? `⚔️ Sınır Çatışması · ${targetNode.name}`
                : `✨ Şehir Keşfi · ${targetNode.name}`}
            </span>
          </div>
          <p className={gameStyles.promptTitle}>{activeMcq.prompt}</p>
          <div className={gameStyles.duelOptions}>
            {activeMcq.options.map((opt, idx) => {
              const isCorrect = idx === activeMcq.correctIndex;
              const isPicked = mcqChoice === idx;
              const cls =
                mcqChoice === null
                  ? gameStyles.duelOptBtn
                  : isCorrect
                    ? `${gameStyles.duelOptBtn} ${gameStyles.choiceCorrect}`
                    : isPicked
                      ? `${gameStyles.duelOptBtn} ${gameStyles.choiceWrong}`
                      : gameStyles.duelOptBtn;
              return (
                <button
                  key={opt}
                  type="button"
                  className={cls}
                  disabled={mcqChoice !== null}
                  onClick={() => handleMcqAnswer(idx)}
                >
                  <span className={gameStyles.duelOptKey}>{["A", "B", "C", "D"][idx]}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {mcqChoice !== null && (
            <div className={gameStyles.feedbackBox}>
              <strong>{clashFeedback}</strong>
              <p style={{ margin: "6px 0 10px" }}>{activeMcq.explanation}</p>
              <button
                type="button"
                className={atlasStyles.primaryActionBtn}
                onClick={continueAfterMcq}
              >
                Turu Tamamla →
              </button>
            </div>
          )}
        </div>
      )}

      {/* MAÇ SONU ÖZETİ */}
      {phase === "finished" && (
        <div className={atlasStyles.cityCard}>
          <h4 className={atlasStyles.cityName}>
            <AppIcon name={totals.outcome === "win" ? "trophy" : "sparkles"} />
            {totals.outcome === "win"
              ? "Harita Düellosunu Kazandın!"
              : totals.outcome === "draw"
                ? "Harita Düellosu Berabere!"
                : "Güzel Mücadele — Hafıza Kazandı!"}
          </h4>
          <p className={atlasStyles.atlasSubtitle}>
            Skor: <strong>{totals.myPoints}</strong> ({totals.myCities} şehir) vs{" "}
            <strong>{totals.oppPoints}</strong> ({totals.oppCities} şehir · {opponent.displayName}).
          </p>
          <button
            type="button"
            className={atlasStyles.primaryActionBtn}
            onClick={() =>
              onComplete({
                rpEarned: totals.rpEarned,
                summary: `1v1 Harita Düellosu tamamlandı: ${totals.myPoints} puan (${totals.myCities} şehir) · Rakip ${opponent.displayName}: ${totals.oppPoints} puan.`,
                preferredCardId: "p-nakba",
              })
            }
          >
            <AppIcon name="sparkles" /> Ödülü Al (+{totals.rpEarned} XH)
          </button>
        </div>
      )}
    </div>
  );
}
