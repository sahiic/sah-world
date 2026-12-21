import {
  AWARENESS_QUIZ_FALLBACK,
  GEOGRAPHY_META,
  type AwarenessQuizQuestion,
  type Geography,
  type QuizOption,
} from "@/lib/awareness";

export type DuelMode = "quick" | "host" | "join" | "ghost";
export type DuelOutcome = "win" | "draw" | "loss";

export type DuelQuestion = {
  id: string;
  geography: Geography;
  regionLabel: string;
  questionText: string;
  options: Record<QuizOption, string>;
  correctOption: QuizOption;
  explanationText: string;
  sourceUrl: string;
};

export type DuelAnswerRecord = {
  questionIndex: number;
  selectedOption: QuizOption | null;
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
};

export const DUEL_QUESTION_COUNT = 5;
export const DUEL_QUESTION_DURATION_MS = 12_000;
export const DUEL_QUICK_MATCH_WAIT_MS = 8_000;

export const BUILTIN_GHOST_PROFILES: DuelGhostProfile[] = [
  { id: "g-meryem", displayName: "Meryem", rankLabel: "Fidan II", accuracy: 0.78, avgResponseMs: 4900 },
  { id: "g-yusuf", displayName: "Yusuf", rankLabel: "Zeytin Dalı I", accuracy: 0.84, avgResponseMs: 4300 },
  { id: "g-zeynep", displayName: "Zeynep", rankLabel: "Filiz III", accuracy: 0.68, avgResponseMs: 5800 },
  { id: "g-omer", displayName: "Ömer", rankLabel: "Zeytin Ağacı II", accuracy: 0.88, avgResponseMs: 3900 },
  { id: "g-hatice", displayName: "Hatice", rankLabel: "Fidan I", accuracy: 0.74, avgResponseMs: 5200 },
];

/**
 * Deterministik PRNG (Mulberry32): İki oyuncuya yalnızca tek bir `seed`
 * göndererek birebir aynı 5 soruyu ve sırayı üretir.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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

export function getDuelQuestionPool(): DuelQuestion[] {
  return AWARENESS_QUIZ_FALLBACK.map((q: AwarenessQuizQuestion) => ({
    id: q.id,
    geography: q.geography,
    regionLabel: GEOGRAPHY_META[q.geography].name,
    questionText: q.questionText,
    options: q.options,
    correctOption: q.correctOption,
    explanationText: q.explanationText,
    sourceUrl: q.sourceUrl,
  }));
}

/**
 * Verilen `seed` ile Filistin + Doğu Türkistan havuzundan dengeli ve
 * deterministik 5 soru seçer.
 */
export function pickDuelQuestions(
  seed: number,
  count: number = DUEL_QUESTION_COUNT,
): DuelQuestion[] {
  const rng = createSeededRandom(seed);
  const pool = [...getDuelQuestionPool()];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  // En az 2 Filistin ve 2 Doğu Türkistan sorusu bulunmasını tercih et
  const filistin = pool.filter((q) => q.geography === "filistin");
  const dogu = pool.filter((q) => q.geography === "dogu_turkistan");
  const picked: DuelQuestion[] = [];
  const half = Math.floor(count / 2);
  picked.push(...filistin.slice(0, half), ...dogu.slice(0, half));

  for (const q of pool) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.id === q.id)) picked.push(q);
  }

  // Seçilen 5 soruyu seed ile son kez karıştır
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked.slice(0, count);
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
 * Hayalet rakibin her soru için gerçekçi cevap süresini ve puanını üretir.
 */
export function buildGhostTimeline(
  questionCount: number,
  ghost: DuelGhostProfile,
  seed: number,
): GhostQuestionEvent[] {
  const rng = createSeededRandom(seed ^ 0x9e37);
  return Array.from({ length: questionCount }, (_, questionIndex) => {
    const jitter = (rng() - 0.5) * 3600;
    const delayMs = Math.round(
      Math.max(2200, Math.min(DUEL_QUESTION_DURATION_MS - 1400, ghost.avgResponseMs + jitter)),
    );
    const correct = rng() < ghost.accuracy;
    const remainingMs = Math.max(0, DUEL_QUESTION_DURATION_MS - delayMs);
    return {
      questionIndex,
      delayMs,
      correct,
      points: calculateQuestionPoints(correct, remainingMs),
    };
  });
}
