import { GEOGRAPHY_META, type Geography, type QuizOption } from "@/lib/awareness";
import {
  createSeededRng,
  defaultMasteryState,
  selectAdaptiveItems,
  type VicdanMasteryState,
} from "@/lib/adaptiveDeckEngine";
import { supabase } from "@/lib/supabase";
import {
  scoreEstimateAnswer,
  TERRITORY_LABELS,
  VICDAN_ESTIMATE_BANK,
  VICDAN_MCQ_BANK,
  type EstimateQuestion,
  type McqQuestion,
  type TerritoryId,
} from "@/lib/vicdanQuestionBank";

export type DuelMode = "quick" | "host" | "join" | "ghost";
export type DuelOutcome = "win" | "draw" | "loss";

const OPTION_KEYS: QuizOption[] = ["A", "B", "C", "D"];

export type DuelMcqQuestion = {
  id: string;
  kind: "mcq";
  geography: Geography;
  territoryId: TerritoryId;
  territoryLabel: string;
  regionLabel: string;
  difficulty: 1 | 2 | 3;
  isReview?: boolean;
  questionText: string;
  options: Record<QuizOption, string>;
  correctOption: QuizOption;
  explanationText: string;
  sourceName: string;
  sourceUrl: string;
};

export type DuelEstimateQuestion = {
  id: string;
  kind: "estimate";
  geography: Geography;
  territoryId: TerritoryId;
  territoryLabel: string;
  regionLabel: string;
  difficulty: 1 | 2 | 3;
  isReview?: boolean;
  questionText: string;
  correctValue: number;
  unit: string;
  minRange: number;
  maxRange: number;
  toleranceAbs: number;
  explanationText: string;
  sourceName: string;
  sourceUrl: string;
};

export type DuelQuestion = DuelMcqQuestion | DuelEstimateQuestion;

export type DuelAnswerRecord = {
  questionIndex: number;
  selectedOption: QuizOption | null;
  estimateGuess?: number | null;
  correct: boolean;
  elapsedMs: number;
  points: number;
};

export type DuelGhostProfile = {
  id: string;
  displayName: string;
  rankLabel: string;
  /** 0..1 arası doğruluk eğilimi */
  accuracy: number;
  /** Ortalama cevap süresi (ms) */
  avgResponseMs: number;
};

export type GhostQuestionEvent = {
  questionIndex: number;
  delayMs: number;
  correct: boolean;
  points: number;
  estimateGuess?: number;
};

export const DUEL_QUESTION_COUNT = 5;
export const DUEL_QUESTION_DURATION_MS = 12_000;
export const DUEL_ESTIMATE_DURATION_MS = 15_000;
export const DUEL_QUICK_MATCH_WAIT_MS = 8_000;

export const BUILTIN_GHOST_PROFILES: DuelGhostProfile[] = [
  { id: "g-meryem", displayName: "Meryem", rankLabel: "Fidan II", accuracy: 0.78, avgResponseMs: 4900 },
  { id: "g-yusuf", displayName: "Yusuf", rankLabel: "Zeytin Dalı I", accuracy: 0.84, avgResponseMs: 4300 },
  { id: "g-zeynep", displayName: "Zeynep", rankLabel: "Filiz III", accuracy: 0.68, avgResponseMs: 5800 },
  { id: "g-omer", displayName: "Ömer", rankLabel: "Zeytin Ağacı II", accuracy: 0.88, avgResponseMs: 3900 },
  { id: "g-hatice", displayName: "Hatice", rankLabel: "Fidan I", accuracy: 0.74, avgResponseMs: 5200 },
];

export function createSeededRandom(seed: number): () => number {
  return createSeededRng(seed);
}

export function generateDuelSeed(): number {
  return Math.floor(100_000 + Math.random() * 899_999);
}

export function generateRoomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function normalizeRoomCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 4);
}

function toDuelMcq(q: McqQuestion & { isReview?: boolean }): DuelMcqQuestion {
  return {
    id: q.id,
    kind: "mcq",
    geography: q.geography,
    territoryId: q.territoryId,
    territoryLabel: TERRITORY_LABELS[q.territoryId],
    regionLabel: GEOGRAPHY_META[q.geography].name,
    difficulty: q.difficulty,
    isReview: q.isReview,
    questionText: q.prompt,
    options: {
      A: q.options[0],
      B: q.options[1],
      C: q.options[2],
      D: q.options[3],
    },
    correctOption: OPTION_KEYS[q.correctIndex],
    explanationText: q.explanation,
    sourceName: q.sourceName,
    sourceUrl: q.sourceUrl,
  };
}

function toDuelEstimate(q: EstimateQuestion & { isReview?: boolean }): DuelEstimateQuestion {
  return {
    id: q.id,
    kind: "estimate",
    geography: q.geography,
    territoryId: q.territoryId,
    territoryLabel: TERRITORY_LABELS[q.territoryId],
    regionLabel: GEOGRAPHY_META[q.geography].name,
    difficulty: q.difficulty,
    isReview: q.isReview,
    questionText: q.prompt,
    correctValue: q.correctValue,
    unit: q.unit,
    minRange: q.minRange,
    maxRange: q.maxRange,
    toleranceAbs: q.toleranceAbs,
    explanationText: q.explanation,
    sourceName: q.sourceName,
    sourceUrl: q.sourceUrl,
  };
}

export function getDuelQuestionPool(): DuelMcqQuestion[] {
  return VICDAN_MCQ_BANK.map((q) => toDuelMcq(q));
}

/**
 * Verilen `seed` + oyuncu ustalığı (`mastery`) ile:
 * - İlk 4 tur: 64 soruluk nitelikli MCQ havuzundan tekrarsız, dengeli sorular
 * - 5. tur (Final): 24 soruluk Bil & Fethet tarzı Yaklaşık Tahmin sorusu!
 * Canlı 1v1 odada iki oyuncunun birebir aynı soruları alması için `usePersonalMastery: false`
 * (ortak seed) kullanılır; solo/hayalet modda oyuncunun `mastery` kaydı tekrarı sıfırlar.
 */
export function pickDuelQuestions(
  seed: number,
  count: number = DUEL_QUESTION_COUNT,
  mastery?: VicdanMasteryState,
  options?: { includeEstimateFinale?: boolean; extraExcludeIds?: string[] },
): DuelQuestion[] {
  const effectiveMastery = mastery ?? defaultMasteryState();
  const includeEstimate = options?.includeEstimateFinale ?? true;
  const mcqCount = includeEstimate && count >= 2 ? count - 1 : count;

  const pickedMcqs = selectAdaptiveItems(VICDAN_MCQ_BANK, effectiveMastery, {
    count: mcqCount,
    seed,
    extraExcludeIds: options?.extraExcludeIds,
    balanceGeographies: true,
  }).map((q) => toDuelMcq(q));

  if (!includeEstimate || count < 2) {
    return pickedMcqs;
  }

  const pickedEst = selectAdaptiveItems(VICDAN_ESTIMATE_BANK, effectiveMastery, {
    count: 1,
    seed: seed ^ 0x2f6e,
    extraExcludeIds: options?.extraExcludeIds,
    balanceGeographies: false,
  }).map((q) => toDuelEstimate(q));

  return [...pickedMcqs, ...pickedEst].slice(0, count);
}

/**
 * Hız bonusu dahil soru puanı:
 * Doğru cevap = 100 + kalan her saniye 10 puan (maks. 220 puan/soru).
 */
export function calculateQuestionPoints(
  isCorrect: boolean,
  remainingMs: number,
): number {
  if (!isCorrect) return 0;
  const clamped = Math.max(0, Math.min(DUEL_QUESTION_DURATION_MS, remainingMs));
  const speedBonus = Math.round((clamped / 1000) * 10);
  return 100 + speedBonus;
}

export function calculateDuelReward(
  myScore: number,
  opponentScore: number,
): { outcome: DuelOutcome; rpEarned: number; label: string } {
  if (myScore > opponentScore) {
    return { outcome: "win", rpEarned: 75, label: "Düelloyu Kazandın" };
  }
  if (myScore === opponentScore) {
    return { outcome: "draw", rpEarned: 55, label: "Berabere Bitti" };
  }
  return { outcome: "loss", rpEarned: 35, label: "Güzel Mücadele — Öğrenme Ödülü" };
}

export function pickGhostOpponent(
  seed: number,
  remoteGhosts?: DuelGhostProfile[],
): DuelGhostProfile {
  const list =
    remoteGhosts && remoteGhosts.length > 0 ? remoteGhosts : BUILTIN_GHOST_PROFILES;
  const rng = createSeededRandom(seed ^ 0x51a7);
  return list[Math.floor(rng() * list.length)];
}

/**
 * Hayalet rakibin her soru için gerçekçi cevap süresini, tahminini ve puanını üretir.
 */
export function buildGhostTimeline(
  deckOrCount: DuelQuestion[] | number,
  ghost: DuelGhostProfile,
  seed: number,
): GhostQuestionEvent[] {
  const rng = createSeededRandom(seed ^ 0x9e37);
  const length = typeof deckOrCount === "number" ? deckOrCount : deckOrCount.length;
  return Array.from({ length }, (_, questionIndex) => {
    const q = typeof deckOrCount === "number" ? null : deckOrCount[questionIndex];
    const durationLimit =
      q?.kind === "estimate" ? DUEL_ESTIMATE_DURATION_MS : DUEL_QUESTION_DURATION_MS;
    const jitter = (rng() - 0.5) * 3600;
    const delayMs = Math.round(
      Math.max(2400, Math.min(durationLimit - 1400, ghost.avgResponseMs + jitter)),
    );
    const remainingMs = Math.max(0, durationLimit - delayMs);

    if (q?.kind === "estimate") {
      // Gerçekçi hayalet tahmini: doğruluk eğilimine göre hedefe yakın sapma
      const spread = (1.15 - ghost.accuracy) * Math.max(q.toleranceAbs * 2.4, (q.maxRange - q.minRange) * 0.14);
      const offset = Math.round((rng() * 2 - 1) * spread);
      const guess = Math.max(q.minRange, Math.min(q.maxRange, q.correctValue + offset));
      const scored = scoreEstimateAnswer(guess, q, remainingMs);
      return {
        questionIndex,
        delayMs,
        correct: scored.isClose,
        points: scored.points,
        estimateGuess: guess,
      };
    }

    const correct = rng() < ghost.accuracy;
    return {
      questionIndex,
      delayMs,
      correct,
      points: calculateQuestionPoints(correct, remainingMs),
    };
  });
}

/**
 * Supabase `vicdan_duel_ghosts` tablosundan gerçek topluluk maç kayıtlarını çeker.
 * Tablo henüz boşsa veya bağlantı yoksa sessizce yerleşik profillere düşer.
 */
export async function fetchCommunityDuelGhosts(
  excludeUserId?: string | null,
): Promise<DuelGhostProfile[]> {
  try {
    let query = supabase
      .from("vicdan_duel_ghosts")
      .select("id, user_id, display_name, rank_label, accuracy, avg_response_ms")
      .order("created_at", { ascending: false })
      .limit(20);
    if (excludeUserId) {
      query = query.neq("user_id", excludeUserId);
    }
    const { data, error } = await query;
    if (error || !Array.isArray(data) || data.length === 0) return [];
    return data.map((row) => ({
      id: String(row.id),
      displayName: String(row.display_name || "SAHİ Üyesi"),
      rankLabel: String(row.rank_label || "Fidan"),
      accuracy: Math.max(0.35, Math.min(0.96, Number(row.accuracy) || 0.72)),
      avgResponseMs: Math.max(2200, Math.min(9500, Number(row.avg_response_ms) || 5000)),
    }));
  } catch {
    return [];
  }
}

/**
 * Tamamlanan bir maçı anonimleştirilmiş hayalet rakip olarak Supabase’e kaydeder.
 */
export async function recordCommunityDuelGhost(params: {
  userId?: string | null;
  displayName: string;
  rankLabel: string;
  answers: DuelAnswerRecord[];
  totalScore: number;
}): Promise<void> {
  if (!params.userId || params.answers.length === 0) return;
  try {
    const correctCount = params.answers.filter((a) => a.correct).length;
    const accuracy = Number((correctCount / params.answers.length).toFixed(2));
    const avgMs = Math.round(
      params.answers.reduce((acc, a) => acc + a.elapsedMs, 0) / params.answers.length,
    );
    await supabase.from("vicdan_duel_ghosts").insert({
      user_id: params.userId,
      display_name: params.displayName.trim().slice(0, 40) || "SAHİ Üyesi",
      rank_label: params.rankLabel.trim().slice(0, 32) || "Tohum",
      accuracy: Math.max(0, Math.min(1, accuracy)),
      avg_response_ms: Math.max(1000, Math.min(12000, avgMs)),
      total_score: Math.max(0, Math.min(1200, Math.round(params.totalScore))),
    });
  } catch {
    /* best-effort telemetry, never blocks user */
  }
}
