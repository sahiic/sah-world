export type AdaptiveQuestionKind = "mcq" | "estimate" | "chronology" | "fact_check";

export type QuestionMasteryRecord = {
  seenCount: number;
  correctCount: number;
  wrongCount: number;
  /** Leitner kutusu: 0 = pekiştirme bekliyor, 1 = 1 gün, 2 = 3 gün, 3 = 7 gün */
  box: 0 | 1 | 2 | 3;
  lastSeenAt: number;
  nextReviewAt: number;
};

export type VicdanMasteryState = {
  version: 1;
  records: Record<string, QuestionMasteryRecord>;
  /** Son görülen 35 soru ID'si (sert tekrar engelleme penceresi) */
  recentQuestionIds: string[];
  /** Son çözülen 20 kelime ID'si */
  recentHangmanIds: string[];
  /** Son eşleştirilen 24 hafıza çifti anahtarı */
  recentMemoryKeys: string[];
  /** Son sorulan 15 boykot markası */
  recentBoycottIds: string[];
  /** Yanlış bilinen boykot markaları (öncelikli pekiştirme) */
  missedBoycottIds: string[];
};

export const MASTERY_STORAGE_KEY = "sah:vicdan-mastery:v1";

const BOX_INTERVALS_MS: Record<0 | 1 | 2 | 3, number> = {
  0: 1000 * 60 * 10, // 10 dakika sonra tekrar sorulabilir
  1: 1000 * 60 * 60 * 24, // 1 gün
  2: 1000 * 60 * 60 * 24 * 3, // 3 gün
  3: 1000 * 60 * 60 * 24 * 7, // 7 gün
};

export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 0x13579bdf;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function defaultMasteryState(): VicdanMasteryState {
  return {
    version: 1,
    records: {},
    recentQuestionIds: [],
    recentHangmanIds: [],
    recentMemoryKeys: [],
    recentBoycottIds: [],
    missedBoycottIds: [],
  };
}

export function loadMasteryState(): VicdanMasteryState {
  if (typeof window === "undefined") return defaultMasteryState();
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return defaultMasteryState();
    const parsed = JSON.parse(raw) as Partial<VicdanMasteryState>;
    return {
      ...defaultMasteryState(),
      ...parsed,
      records:
        parsed.records && typeof parsed.records === "object"
          ? parsed.records
          : {},
      recentQuestionIds: Array.isArray(parsed.recentQuestionIds)
        ? parsed.recentQuestionIds
        : [],
      recentHangmanIds: Array.isArray(parsed.recentHangmanIds)
        ? parsed.recentHangmanIds
        : [],
      recentMemoryKeys: Array.isArray(parsed.recentMemoryKeys)
        ? parsed.recentMemoryKeys
        : [],
      recentBoycottIds: Array.isArray(parsed.recentBoycottIds)
        ? parsed.recentBoycottIds
        : [],
      missedBoycottIds: Array.isArray(parsed.missedBoycottIds)
        ? parsed.missedBoycottIds
        : [],
    };
  } catch {
    return defaultMasteryState();
  }
}

export function saveMasteryState(state: VicdanMasteryState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore storage quota errors */
  }
}

export function recordQuestionOutcome(
  state: VicdanMasteryState,
  questionId: string,
  isCorrect: boolean,
  nowMs = Date.now(),
): VicdanMasteryState {
  const prev = state.records[questionId];
  const prevBox = prev?.box ?? 0;
  const nextBox: 0 | 1 | 2 | 3 = isCorrect
    ? (Math.min(3, prevBox + 1) as 0 | 1 | 2 | 3)
    : 0;

  const nextRec: QuestionMasteryRecord = {
    seenCount: (prev?.seenCount ?? 0) + 1,
    correctCount: (prev?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    wrongCount: (prev?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
    box: nextBox,
    lastSeenAt: nowMs,
    nextReviewAt: nowMs + BOX_INTERVALS_MS[nextBox],
  };

  const recentQuestionIds = [
    questionId,
    ...state.recentQuestionIds.filter((id) => id !== questionId),
  ].slice(0, 35);

  return {
    ...state,
    records: { ...state.records, [questionId]: nextRec },
    recentQuestionIds,
  };
}

export function recordRecentIds(
  current: string[],
  added: string[],
  limit: number,
): string[] {
  const merged = [...added, ...current];
  const unique: string[] = [];
  for (const id of merged) {
    if (!unique.includes(id)) unique.push(id);
    if (unique.length >= limit) break;
  }
  return unique;
}

export function recordBoycottOutcome(
  state: VicdanMasteryState,
  brandId: string,
  isCorrect: boolean,
): VicdanMasteryState {
  const recentBoycottIds = recordRecentIds(state.recentBoycottIds, [brandId], 15);
  const missedBoycottIds = isCorrect
    ? state.missedBoycottIds.filter((id) => id !== brandId)
    : recordRecentIds(state.missedBoycottIds, [brandId], 20);
  return {
    ...state,
    recentBoycottIds,
    missedBoycottIds,
  };
}

export type AdaptiveSelectable = {
  id: string;
  geography: string;
  difficulty?: 1 | 2 | 3;
};

export type SelectAdaptiveOptions = {
  count: number;
  seed: number;
  nowMs?: number;
  /** Harici (ör. 1v1 rakibin son soruları) hariç tutulacak ID'ler */
  extraExcludeIds?: string[];
  /** Coğrafyaları dengeli dağıt */
  balanceGeographies?: boolean;
};

/**
 * Sıfır Tekrarlı Uyarlanabilir Soru Seçici:
 * 1) Öncelik: Daha önce hiç görülmemiş sorular (Unseen)
 * 2) Öncelik: Yanlış yapılıp tekrar zamanı gelmiş sorular (Due Review — Box 0/1)
 * 3) Öncelik: Uzun süredir görülmeyen sorular (Cooldown dışında)
 * 4) Son çare: Havuz tükenirse en eski görülenler
 */
export function selectAdaptiveItems<T extends AdaptiveSelectable>(
  pool: readonly T[],
  mastery: VicdanMasteryState,
  options: SelectAdaptiveOptions,
): Array<T & { isReview?: boolean }> {
  const {
    count,
    seed,
    nowMs = Date.now(),
    extraExcludeIds = [],
    balanceGeographies = true,
  } = options;
  if (pool.length === 0 || count <= 0) return [];

  const rng = createSeededRng(seed);
  const cooldownSet = new Set([
    ...mastery.recentQuestionIds,
    ...extraExcludeIds,
  ]);

  const shuffle = <X,>(arr: X[]): X[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const dueReview: Array<T & { isReview?: boolean }> = [];
  const unseen: Array<T & { isReview?: boolean }> = [];
  const stale: Array<T & { isReview?: boolean }> = [];
  const fallbackCooldown: Array<T & { isReview?: boolean }> = [];

  for (const item of pool) {
    const rec = mastery.records[item.id];
    const inCooldown = cooldownSet.has(item.id);
    if (!rec) {
      if (inCooldown) fallbackCooldown.push(item);
      else unseen.push(item);
      continue;
    }
    if (rec.box <= 1 && rec.wrongCount > 0 && nowMs >= rec.nextReviewAt && !inCooldown) {
      dueReview.push({ ...item, isReview: true });
    } else if (!inCooldown) {
      stale.push(item);
    } else {
      fallbackCooldown.push(item);
    }
  }

  // En eski görülenleri öne al (cooldown fallback için)
  fallbackCooldown.sort((a, b) => {
    const aTime = mastery.records[a.id]?.lastSeenAt ?? 0;
    const bTime = mastery.records[b.id]?.lastSeenAt ?? 0;
    return aTime - bTime;
  });

  // 1 adet zamanı gelmiş yanlış tekrarını başa al, kalanları taze sorulardan çek
  const maxReviews = Math.min(dueReview.length, Math.max(1, Math.floor(count * 0.25)));
  const orderedCandidates: Array<T & { isReview?: boolean }> = [
    ...shuffle(dueReview).slice(0, maxReviews),
    ...shuffle(unseen),
    ...shuffle(dueReview).slice(maxReviews),
    ...shuffle(stale),
    ...fallbackCooldown,
  ];

  if (!balanceGeographies) {
    return orderedCandidates.slice(0, count);
  }

  const filistin = orderedCandidates.filter((q) => q.geography === "filistin");
  const dogu = orderedCandidates.filter((q) => q.geography === "dogu_turkistan");
  const picked: Array<T & { isReview?: boolean }> = [];
  const usedIds = new Set<string>();
  const half = Math.floor(count / 2);

  for (const item of filistin) {
    if (picked.length >= half) break;
    picked.push(item);
    usedIds.add(item.id);
  }
  for (const item of dogu) {
    if (picked.length >= half * 2) break;
    if (!usedIds.has(item.id)) {
      picked.push(item);
      usedIds.add(item.id);
    }
  }
  for (const item of orderedCandidates) {
    if (picked.length >= count) break;
    if (!usedIds.has(item.id)) {
      picked.push(item);
      usedIds.add(item.id);
    }
  }

  return shuffle(picked).slice(0, count);
}

export function getMasterySummary(
  poolIds: string[],
  mastery: VicdanMasteryState,
  nowMs = Date.now(),
) {
  let discovered = 0;
  let mastered = 0;
  let dueReview = 0;
  for (const id of poolIds) {
    const rec = mastery.records[id];
    if (!rec) continue;
    discovered++;
    if (rec.box >= 2) mastered++;
    if (rec.box <= 1 && rec.wrongCount > 0 && nowMs >= rec.nextReviewAt) dueReview++;
  }
  return {
    total: poolIds.length,
    discovered,
    mastered,
    dueReview,
    discoveryPct: poolIds.length ? Math.round((discovered / poolIds.length) * 100) : 0,
  };
}
