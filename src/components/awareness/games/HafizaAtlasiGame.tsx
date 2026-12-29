"use client";

import { useMemo, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import {
  createSeededRng,
  loadMasteryState,
  recordQuestionOutcome,
  saveMasteryState,
} from "@/lib/adaptiveDeckEngine";
import {
  ATLAS_REGIONS,
  ATLAS_TERRITORIES,
  buildTerritoryMissionDeck,
  getAtlasSummary,
  isTerritoryUnlocked,
  loadAtlasProgress,
  saveAtlasProgress,
  type AnyAtlasQuestion,
  type AnyTerritoryId,
  type AtlasRegionKey,
  type AtlasTerritoryNode,
  type TerritoryProgressMap,
} from "@/lib/vicdanAtlasData";
import {
  scoreEstimateAnswer,
  type ChronologyItem,
  type FactCheckVerdict,
} from "@/lib/vicdanQuestionBank";
import { syncQuestionMastery, syncTerritoryProgress } from "@/lib/vicdanSync";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import atlasStyles from "./HafizaAtlasi.module.css";
import gameStyles from "./Games.module.css";

const VERDICT_OPTIONS: Array<{ id: FactCheckVerdict; label: string; icon: string }> = [
  { id: "true", label: "Doğru", icon: "check" },
  { id: "false", label: "Yanlış", icon: "x" },
  { id: "unverified", label: "Kesin Veri Yok", icon: "help-circle" },
];

const KIND_LABELS: Record<AnyAtlasQuestion["kind"], string> = {
  mcq: "Çoktan Seçmeli",
  fact_check: "Kaynak Dedektifi",
  chronology: "Kronoloji Diz",
  estimate: "🎯 Yaklaşık Tahmin",
};

function renderLandSilhouette(region: AtlasRegionKey) {
  if (region === "filistin") {
    return (
      <path
        className={atlasStyles.landSilhouette}
        d="M115,24 L175,26 L265,68 L272,188 L268,295 L235,392 L175,390 L66,336 L68,262 L92,165 L108,82 Z"
      />
    );
  }
  if (region === "dogu_turkistan") {
    return (
      <path
        className={atlasStyles.landSilhouette}
        d="M52,58 L145,28 L286,32 L385,78 L374,158 L302,262 L120,268 L38,205 L36,118 Z"
      />
    );
  }
  return (
    <g>
      <path
        className={atlasStyles.landSilhouette}
        d="M36,52 L196,60 L196,174 L46,204 Z"
      />
      <path
        className={atlasStyles.landSilhouette}
        d="M74,205 L224,196 L216,274 L84,274 Z"
      />
      <path
        className={atlasStyles.landSilhouette}
        d="M284,96 L382,114 L378,256 L288,244 Z"
      />
    </g>
  );
}

function shuffleChrono(items: ChronologyItem[], seed: number): ChronologyItem[] {
  const rng = createSeededRng(seed);
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((it, idx) => it.id === items[idx].id) && arr.length >= 2) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export default function HafizaAtlasiGame({
  userId,
  onComplete,
}: {
  userId?: string | null;
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const [region, setRegion] = useState<AtlasRegionKey>("filistin");
  const [progress, setProgress] = useState<TerritoryProgressMap>(() => loadAtlasProgress());
  const [selectedId, setSelectedId] = useState<AnyTerritoryId>("ps-kudus");

  // Aktif 3-soruluk şehir ihya görevi durumu
  const [missionCity, setMissionCity] = useState<AtlasTerritoryNode | null>(null);
  const [missionDeck, setMissionDeck] = useState<AnyAtlasQuestion[]>([]);
  const [missionSeed, setMissionSeed] = useState(1);
  const [step, setStep] = useState(0);
  const [missionCorrect, setMissionCorrect] = useState(0);
  const [mcqChoice, setMcqChoice] = useState<number | null>(null);
  const [fcChoice, setFcChoice] = useState<FactCheckVerdict | null>(null);
  const [chronoOrder, setChronoOrder] = useState<string[]>([]);
  const [chronoLocked, setChronoLocked] = useState(false);
  const [estDraft, setEstDraft] = useState<number | null>(null);
  const [estSubmitted, setEstSubmitted] = useState<number | null>(null);

  // Şehir tamamlandı özet durumu
  const [celebration, setCelebration] = useState<{
    city: AtlasTerritoryNode;
    starsEarned: 0 | 1 | 2 | 3;
    newlyUnlocked: AtlasTerritoryNode[];
    sessionXh: number;
  } | null>(null);
  const [sessionEarnedXh, setSessionEarnedXh] = useState(0);
  const [sessionCitiesDone, setSessionCitiesDone] = useState(0);

  const regionMeta = useMemo(
    () => ATLAS_REGIONS.find((r) => r.id === region) ?? ATLAS_REGIONS[0],
    [region],
  );
  const regionNodes = useMemo(
    () => ATLAS_TERRITORIES.filter((t) => t.region === region),
    [region],
  );
  const totalSummary = useMemo(() => getAtlasSummary(progress), [progress]);

  const selectedNode = useMemo(
    () =>
      regionNodes.find((n) => n.id === selectedId) ??
      regionNodes.find((n) => n.isStarter) ??
      regionNodes[0],
    [regionNodes, selectedId],
  );

  // Bölge içi benzersiz kenar (komşuluk) listesi
  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ a: AtlasTerritoryNode; b: AtlasTerritoryNode; lit: boolean }> = [];
    for (const node of regionNodes) {
      for (const nId of node.neighbors) {
        const target = regionNodes.find((t) => t.id === nId);
        if (!target) continue;
        const key = [node.id, target.id].sort().join("|");
        if (seen.has(key)) continue;
        seen.add(key);
        const lit =
          (progress[node.id]?.stars ?? 0) >= 1 && (progress[target.id]?.stars ?? 0) >= 1;
        list.push({ a: node, b: target, lit });
      }
    }
    return list;
  }, [progress, regionNodes]);

  const switchRegion = (next: AtlasRegionKey) => {
    setRegion(next);
    const starter = ATLAS_TERRITORIES.find((t) => t.region === next && t.isStarter);
    const first = ATLAS_TERRITORIES.find((t) => t.region === next);
    if (starter) setSelectedId(starter.id);
    else if (first) setSelectedId(first.id);
  };

  const resetQuestionInputs = () => {
    setMcqChoice(null);
    setFcChoice(null);
    setChronoOrder([]);
    setChronoLocked(false);
    setEstDraft(null);
    setEstSubmitted(null);
  };

  const startCityMission = (city: AtlasTerritoryNode) => {
    const mastery = loadMasteryState();
    const deck = buildTerritoryMissionDeck(city.id, mastery.recentQuestionIds);
    setMissionCity(city);
    setMissionDeck(deck);
    setMissionSeed(Math.floor(1000 + Math.random() * 90000));
    setStep(0);
    setMissionCorrect(0);
    setCelebration(null);
    resetQuestionInputs();
  };

  const currentQuestion = missionDeck[step] ?? null;

  const shuffledChrono = useMemo(() => {
    if (!currentQuestion || currentQuestion.kind !== "chronology") return [];
    return shuffleChrono(currentQuestion.items, missionSeed + step * 37);
  }, [currentQuestion, missionSeed, step]);

  const recordAnswer = (qId: string, isCorrect: boolean) => {
    const nextMastery = recordQuestionOutcome(loadMasteryState(), qId, isCorrect);
    saveMasteryState(nextMastery);
    const entry = nextMastery.records[qId];
    if (userId && entry) {
      void syncQuestionMastery({
        userId,
        questionId: qId,
        box: entry.box,
        seenCount: entry.seenCount,
        correctCount: entry.correctCount,
        nextReviewAt: new Date(entry.nextReviewAt).toISOString(),
      });
    }
    if (isCorrect) setMissionCorrect((c) => c + 1);
  };

  const finishMission = () => {
    if (!missionCity) return;
    const earnedStars = Math.min(3, Math.max(0, missionCorrect)) as 0 | 1 | 2 | 3;
    const prevStars = progress[missionCity.id]?.stars ?? 0;
    const bestStars = Math.max(prevStars, earnedStars) as 0 | 1 | 2 | 3;

    const unlockedBefore = new Set(
      ATLAS_TERRITORIES.filter((t) => isTerritoryUnlocked(t.id, progress)).map((t) => t.id),
    );

    const nextProgress: TerritoryProgressMap =
      bestStars > 0
        ? {
            ...progress,
            [missionCity.id]: {
              stars: bestStars,
              illuminatedAt: progress[missionCity.id]?.illuminatedAt ?? new Date().toISOString(),
            },
          }
        : progress;

    setProgress(nextProgress);
    saveAtlasProgress(nextProgress);

    if (userId && bestStars > 0) {
      void syncTerritoryProgress({
        userId,
        territoryId: missionCity.id,
        stars: bestStars,
      });
    }

    const newlyUnlocked = ATLAS_TERRITORIES.filter(
      (t) => !unlockedBefore.has(t.id) && isTerritoryUnlocked(t.id, nextProgress),
    );
    const missionXh = earnedStars >= 3 ? 90 : earnedStars === 2 ? 70 : earnedStars === 1 ? 50 : 25;
    setSessionEarnedXh((prev) => prev + missionXh);
    if (earnedStars >= 1) setSessionCitiesDone((prev) => prev + 1);

    setCelebration({
      city: missionCity,
      starsEarned: earnedStars,
      newlyUnlocked,
      sessionXh: missionXh,
    });
    setMissionCity(null);
    setMissionDeck([]);
  };

  // ═══ MOD 1: ŞEHİR TAMAMLAMA KUTLAMA KARTI ═══
  if (celebration) {
    return (
      <div className={atlasStyles.atlasWrap}>
        <div className={atlasStyles.cityCard}>
          <div className={atlasStyles.cityCardHead}>
            <div>
              <h4 className={atlasStyles.cityName}>
                <AppIcon name={celebration.starsEarned >= 1 ? "sparkles" : "compass"} />
                {celebration.city.name}{" "}
                {celebration.starsEarned >= 1 ? "Aydınlandı!" : "Keşif Denemesi"}
              </h4>
              <div className={atlasStyles.citySub}>
                3 sorudan {celebration.starsEarned} doğru · +{celebration.sessionXh} XH kazanıldı
              </div>
            </div>
            <span className={atlasStyles.starRow}>
              {"★".repeat(celebration.starsEarned)}
              {"☆".repeat(3 - celebration.starsEarned)}
            </span>
          </div>

          {celebration.starsEarned >= 1 && (
            <div className={atlasStyles.sealBox}>
              <div className={atlasStyles.sealTitle}>
                <AppIcon name="certificate" /> {celebration.city.sealTitle} Açıldı
              </div>
              <p className={atlasStyles.sealFact}>{celebration.city.heritageFact}</p>
              <a
                href={celebration.city.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={atlasStyles.sealLink}
              >
                {celebration.city.sourceName} <AppIcon name="external-link" />
              </a>
            </div>
          )}

          {celebration.newlyUnlocked.length > 0 && (
            <div className={atlasStyles.fogNotice}>
              <strong>Keşif Sisi Aralandı!</strong> Yeni komşu şehirler haritada açıldı:
              <div className={atlasStyles.neighborPills}>
                {celebration.newlyUnlocked.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className={atlasStyles.neighborBtn}
                    onClick={() => {
                      setSelectedId(n.id);
                      setCelebration(null);
                    }}
                  >
                    {n.name} →
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className={atlasStyles.cityActions}>
            <button
              type="button"
              className={atlasStyles.primaryActionBtn}
              onClick={() => setCelebration(null)}
            >
              <AppIcon name="map-2" /> Atlas’ta Yeni Şehir Seç
            </button>
            <button
              type="button"
              className={atlasStyles.secondaryActionBtn}
              onClick={() =>
                onComplete({
                  rpEarned: Math.max(45, sessionEarnedXh),
                  summary: `Hafıza Atlası’nda ${Math.max(1, sessionCitiesDone)} şehir keşfedildi (${totalSummary.illuminated}/${totalSummary.total} şehir aydınlandı).`,
                  preferredCardId:
                    celebration.city.region === "dogu_turkistan" ? "e-history" : "p-nakba",
                })
              }
            >
              <AppIcon name="check" /> Ödülü Kaydet (+{sessionEarnedXh} XH)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ═══ MOD 2: 3 ADIMLIK ŞEHİR İHYA GÖREVİ ═══
  if (missionCity && currentQuestion) {
    const estValue =
      currentQuestion.kind === "estimate"
        ? (estDraft ?? Math.round((currentQuestion.minRange + currentQuestion.maxRange) / 2))
        : 0;

    const answered =
      (currentQuestion.kind === "mcq" && mcqChoice !== null) ||
      (currentQuestion.kind === "fact_check" && fcChoice !== null) ||
      (currentQuestion.kind === "chronology" && chronoLocked) ||
      (currentQuestion.kind === "estimate" && estSubmitted !== null);

    const estScored =
      currentQuestion.kind === "estimate" && estSubmitted !== null
        ? scoreEstimateAnswer(estSubmitted, currentQuestion, 6000)
        : null;

    return (
      <div className={gameStyles.wrap}>
        <div className={gameStyles.hud}>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <span className={gameStyles.hudPill}>
              {missionCity.name} · Adım {step + 1}/{missionDeck.length}
            </span>
            <span className={gameStyles.hudPill}>{KIND_LABELS[currentQuestion.kind]}</span>
          </div>
          <button
            type="button"
            className={gameStyles.hudPill}
            style={{ cursor: "pointer", border: 0 }}
            onClick={() => {
              setMissionCity(null);
              setMissionDeck([]);
            }}
          >
            ← Haritaya Dön
          </button>
        </div>

        <div className={atlasStyles.questionCardBox}>
          <p className={gameStyles.promptTitle}>{currentQuestion.prompt}</p>

          {currentQuestion.kind === "mcq" && (
            <div className={gameStyles.duelOptions}>
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = mcqChoice === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                const cls =
                  mcqChoice === null
                    ? gameStyles.duelOptBtn
                    : isCorrect
                      ? `${gameStyles.duelOptBtn} ${gameStyles.choiceCorrect}`
                      : isSelected
                        ? `${gameStyles.duelOptBtn} ${gameStyles.choiceWrong}`
                        : gameStyles.duelOptBtn;
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    disabled={mcqChoice !== null}
                    onClick={() => {
                      setMcqChoice(idx);
                      recordAnswer(currentQuestion.id, isCorrect);
                    }}
                  >
                    <span className={gameStyles.duelOptKey}>{["A", "B", "C", "D"][idx]}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.kind === "fact_check" && (
            <>
              <blockquote className={gameStyles.factQuote}>“{currentQuestion.statement}”</blockquote>
              <div className={gameStyles.factVerdictGrid}>
                {VERDICT_OPTIONS.map((v) => {
                  const isCorrect = v.id === currentQuestion.verdict;
                  const isPicked = fcChoice === v.id;
                  const cls =
                    fcChoice === null
                      ? gameStyles.factVerdictBtn
                      : isCorrect
                        ? `${gameStyles.factVerdictBtn} ${gameStyles.choiceCorrect}`
                        : isPicked
                          ? `${gameStyles.factVerdictBtn} ${gameStyles.choiceWrong}`
                          : gameStyles.factVerdictBtn;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      className={cls}
                      disabled={fcChoice !== null}
                      onClick={() => {
                        setFcChoice(v.id);
                        recordAnswer(currentQuestion.id, isCorrect);
                      }}
                    >
                      <AppIcon name={v.icon} />
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {currentQuestion.kind === "chronology" && (
            <div className={gameStyles.chronoList}>
              {shuffledChrono.map((item) => {
                const orderIdx = chronoOrder.indexOf(item.id);
                const trueIdx = currentQuestion.items.findIndex((i) => i.id === item.id);
                const cls = !chronoLocked
                  ? `${gameStyles.duelOptBtn} ${orderIdx >= 0 ? gameStyles.choiceCorrect : ""}`
                  : orderIdx === trueIdx
                    ? `${gameStyles.duelOptBtn} ${gameStyles.choiceCorrect}`
                    : `${gameStyles.duelOptBtn} ${gameStyles.choiceWrong}`;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={cls}
                    disabled={chronoLocked}
                    onClick={() => {
                      if (chronoOrder.includes(item.id)) {
                        setChronoOrder((prev) => prev.filter((x) => x !== item.id));
                        return;
                      }
                      const next = [...chronoOrder, item.id];
                      setChronoOrder(next);
                      if (next.length === currentQuestion.items.length) {
                        setChronoLocked(true);
                        const allOk = currentQuestion.items.every((it, i) => it.id === next[i]);
                        recordAnswer(currentQuestion.id, allOk);
                      }
                    }}
                  >
                    <span className={gameStyles.duelOptKey}>
                      {orderIdx >= 0 ? orderIdx + 1 : "•"}
                    </span>
                    <span>
                      {item.label}
                      {chronoLocked ? ` (${item.year})` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.kind === "estimate" && (
            <div className={gameStyles.estimatePanel}>
              <div className={gameStyles.estimateDisplay}>
                <strong>{estValue.toLocaleString("tr-TR")}</strong>
                <span>{currentQuestion.unit}</span>
              </div>
              <input
                type="range"
                className={gameStyles.estimateSlider}
                min={currentQuestion.minRange}
                max={currentQuestion.maxRange}
                step={Math.max(1, Math.round((currentQuestion.maxRange - currentQuestion.minRange) / 100))}
                value={estValue}
                disabled={estSubmitted !== null}
                onChange={(e) => setEstDraft(Number(e.target.value))}
                aria-label="Tahmin değeri"
              />
              {estSubmitted === null ? (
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
                              currentQuestion.minRange,
                              Math.min(currentQuestion.maxRange, estValue + delta),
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
                    onClick={() => {
                      setEstSubmitted(estValue);
                      const res = scoreEstimateAnswer(estValue, currentQuestion, 6000);
                      recordAnswer(currentQuestion.id, res.isClose);
                    }}
                  >
                    <AppIcon name="target" /> Tahmini Kilitle
                  </button>
                </>
              ) : (
                estScored && (
                  <div className={gameStyles.feedbackBox}>
                    <strong>
                      {estScored.isClose ? "Harika Yaklaşım!" : "Yakın Kayıt"} — Gerçek değer:{" "}
                      {currentQuestion.correctValue.toLocaleString("tr-TR")} {currentQuestion.unit}
                    </strong>{" "}
                    (Sapma: ±{estScored.diff.toLocaleString("tr-TR")})
                  </div>
                )
              )}
            </div>
          )}

          {answered && (
            <div className={gameStyles.feedbackBox}>
              <p style={{ margin: "0 0 6px" }}>{currentQuestion.explanation}</p>
              <a
                href={currentQuestion.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={atlasStyles.sealLink}
              >
                {currentQuestion.sourceName} <AppIcon name="external-link" />
              </a>
              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className={atlasStyles.primaryActionBtn}
                  onClick={() => {
                    if (step + 1 < missionDeck.length) {
                      setStep((s) => s + 1);
                      resetQuestionInputs();
                    } else {
                      finishMission();
                    }
                  }}
                >
                  {step + 1 < missionDeck.length ? "Sonraki Adım →" : "Şehri Mühürle ★"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ═══ MOD 3: ETKİLEŞİMLİ HAFIZA ATLASI HARİTASI ═══
  const selectedStars = selectedNode ? (progress[selectedNode.id]?.stars ?? 0) : 0;
  const selectedUnlocked = selectedNode ? isTerritoryUnlocked(selectedNode.id, progress) : false;
  const unlockedNeighborsOfLocked =
    selectedNode && !selectedUnlocked
      ? selectedNode.neighbors
          .map((id) => ATLAS_TERRITORIES.find((t) => t.id === id))
          .filter((t): t is AtlasTerritoryNode => Boolean(t && isTerritoryUnlocked(t.id, progress)))
      : [];

  return (
    <div className={atlasStyles.atlasWrap}>
      <div className={atlasStyles.atlasHeader}>
        <div className={atlasStyles.atlasTabs} role="tablist" aria-label="Atlas bölgeleri">
          {ATLAS_REGIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={region === r.id}
              className={`${atlasStyles.atlasTabBtn} ${
                region === r.id ? atlasStyles.atlasTabBtnActive : ""
              }`}
              onClick={() => switchRegion(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <span className={atlasStyles.atlasProgressPill}>
          <AppIcon name="sparkles" /> {totalSummary.illuminated}/{totalSummary.total} Şehir Aydınlandı
        </span>
      </div>

      <p className={atlasStyles.atlasSubtitle}>{regionMeta.subtitle}</p>

      {/* İNTERAKTİF SVG HARİTA */}
      <div className={atlasStyles.mapStage}>
        <svg
          className={atlasStyles.mapSvg}
          viewBox={regionMeta.viewBox}
          role="img"
          aria-label={`${regionMeta.label} Etkileşimli Hafıza Atlası`}
        >
          {renderLandSilhouette(region)}

          {/* Komşuluk rotaları */}
          {edges.map((e) => (
            <line
              key={`${e.a.id}-${e.b.id}`}
              x1={e.a.x}
              y1={e.a.y}
              x2={e.b.x}
              y2={e.b.y}
              className={`${atlasStyles.routeLine} ${e.lit ? atlasStyles.routeLineLit : ""}`}
            />
          ))}

          {/* Şehir düğümleri */}
          {regionNodes.map((node) => {
            const stars = progress[node.id]?.stars ?? 0;
            const unlocked = isTerritoryUnlocked(node.id, progress);
            const isSelected = selectedNode?.id === node.id;
            const radius = node.isCitadel ? 16 : 13;

            const circleClass =
              stars >= 1
                ? atlasStyles.nodeCircleLit
                : unlocked
                  ? atlasStyles.nodeCircleUnlocked
                  : atlasStyles.nodeCircleLocked;

            return (
              <g
                key={node.id}
                className={atlasStyles.nodeGroup}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedId(node.id)}
                role="button"
                tabIndex={0}
                aria-label={`${node.name} — ${stars >= 1 ? `${stars} yıldız aydınlandı` : unlocked ? "Keşfe açık" : "Keşif sisinde kilitli"}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
              >
                {/* 48px mobil dokunma hedefi */}
                <circle r={24} fill="transparent" />
                {unlocked && stars === 0 && (
                  <circle r={radius + 4} className={atlasStyles.nodePulse} />
                )}
                <circle
                  r={radius}
                  className={`${circleClass} ${isSelected ? atlasStyles.nodeCircleSelected : ""}`}
                />
                <text
                  y={4}
                  textAnchor="middle"
                  fontSize={node.isCitadel ? 12 : 10}
                  fontWeight={800}
                  className={
                    stars >= 1
                      ? atlasStyles.nodeGlyphLight
                      : unlocked
                        ? atlasStyles.nodeGlyphUnlocked
                        : atlasStyles.nodeGlyph
                  }
                >
                  {stars >= 1 ? "★" : node.isCitadel ? "♛" : unlocked ? "●" : "?"}
                </text>
                <text
                  y={radius + 13}
                  className={`${atlasStyles.nodeLabel} ${!unlocked ? atlasStyles.nodeLabelLocked : ""}`}
                >
                  {node.name}
                </text>
                {stars > 0 && (
                  <text y={radius + 23} className={atlasStyles.nodeStarsText}>
                    {"★".repeat(stars)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        <div className={atlasStyles.mapLegend}>
          <span className={atlasStyles.legendItem}>
            <i className={atlasStyles.legendDot} style={{ background: "#059669" }} /> Aydınlandı
          </span>
          <span className={atlasStyles.legendItem}>
            <i className={atlasStyles.legendDot} style={{ background: "#d97706" }} /> Keşfe Açık
          </span>
          <span className={atlasStyles.legendItem}>
            <i className={atlasStyles.legendDot} style={{ background: "#94a3b8" }} /> Keşif Sisinde
          </span>
          <span className={atlasStyles.legendItem}>♛ Merkez Kale</span>
        </div>
      </div>

      {/* SEÇİLİ ŞEHİR KARTI */}
      {selectedNode && (
        <div className={atlasStyles.cityCard}>
          <div className={atlasStyles.cityCardHead}>
            <div>
              <h4 className={atlasStyles.cityName}>
                {selectedNode.name}
                {selectedNode.isCitadel && (
                  <span className={atlasStyles.citadelBadge}>♛ Merkez Kale</span>
                )}
              </h4>
              <div className={atlasStyles.citySub}>{selectedNode.subLabel}</div>
            </div>
            <span className={atlasStyles.starRow} aria-label={`${selectedStars} yıldız`}>
              {"★".repeat(selectedStars)}
              {"☆".repeat(3 - selectedStars)}
            </span>
          </div>

          {selectedStars >= 1 ? (
            <div className={atlasStyles.sealBox}>
              <div className={atlasStyles.sealTitle}>
                <AppIcon name="certificate" /> {selectedNode.sealTitle}
              </div>
              <p className={atlasStyles.sealFact}>{selectedNode.heritageFact}</p>
              <a
                href={selectedNode.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={atlasStyles.sealLink}
              >
                {selectedNode.sourceName} <AppIcon name="external-link" />
              </a>
            </div>
          ) : selectedUnlocked ? (
            <p className={atlasStyles.atlasSubtitle}>
              Bu şehir keşfe açık! 3 kaynaklı soruyu çözerek <strong>{selectedNode.name}</strong> şehrini aydınlat, mührünü aç ve komşu şehirlerin sisini arala.
            </p>
          ) : (
            <div className={atlasStyles.fogNotice}>
              <strong>Keşif Sisinde:</strong> {selectedNode.name} şehrini açmak için önce bağlı komşu şehirlerden birini aydınlatmalısın.
              {unlockedNeighborsOfLocked.length > 0 && (
                <div className={atlasStyles.neighborPills}>
                  {unlockedNeighborsOfLocked.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      className={atlasStyles.neighborBtn}
                      onClick={() => setSelectedId(n.id)}
                    >
                      Açık komşuya git: {n.name} →
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className={atlasStyles.cityActions}>
            {selectedUnlocked && (
              <button
                type="button"
                className={atlasStyles.primaryActionBtn}
                onClick={() => startCityMission(selectedNode)}
              >
                <AppIcon name="sparkles" />
                {selectedStars === 0
                  ? `${selectedNode.name}’i Aydınlat (3 Soru)`
                  : selectedStars < 3
                    ? `3 Yıldıza Tamamla (${selectedStars}/3)`
                    : "Bilgini Tazele (3 Soru)"}
              </button>
            )}
            {sessionEarnedXh > 0 && (
              <button
                type="button"
                className={atlasStyles.secondaryActionBtn}
                onClick={() =>
                  onComplete({
                    rpEarned: sessionEarnedXh,
                    summary: `Hafıza Atlası’nda ${sessionCitiesDone} şehir aydınlatıldı (Toplam ${totalSummary.illuminated}/${totalSummary.total}).`,
                    preferredCardId:
                      selectedNode.region === "dogu_turkistan" ? "e-history" : "p-nakba",
                  })
                }
              >
                <AppIcon name="check" /> Oturumu Bitir (+{sessionEarnedXh} XH)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
