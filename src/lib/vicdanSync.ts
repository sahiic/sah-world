import { supabase } from "@/lib/supabase";

export type GroupAtlasProgress = {
  illuminatedTerritories: number;
  totalStars: number;
  contributors: number;
};

/**
 * Kullanıcının bir şehirdeki aydınlatma yıldızını Supabase `user_territory_progress` tablosuna senkronize eder.
 * Çevrimdışı veya misafir oturumunda sessizce geçer; UI'yı asla bloklamaz.
 */
export async function syncTerritoryProgress(params: {
  userId?: string | null;
  territoryId: string;
  stars: 0 | 1 | 2 | 3;
}): Promise<void> {
  if (!params.userId || params.stars <= 0) return;
  try {
    await supabase.from("user_territory_progress").upsert(
      {
        user_id: params.userId,
        territory_id: params.territoryId,
        stars: params.stars,
        illuminated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,territory_id" },
    );
  } catch {
    /* best-effort sync */
  }
}

/**
 * Kullanıcının soru bazlı SM-2 / Leitner kutusunu Supabase `user_question_mastery` tablosuna yazar.
 */
export async function syncQuestionMastery(params: {
  userId?: string | null;
  questionId: string;
  box: 0 | 1 | 2 | 3;
  seenCount: number;
  correctCount: number;
  nextReviewAt: string | null;
}): Promise<void> {
  if (!params.userId) return;
  try {
    await supabase.from("user_question_mastery").upsert(
      {
        user_id: params.userId,
        question_id: params.questionId,
        box: params.box,
        seen_count: params.seenCount,
        correct_count: params.correctCount,
        last_seen_at: new Date().toISOString(),
        next_review_at: params.nextReviewAt ?? undefined,
      },
      { onConflict: "user_id,question_id" },
    );
  } catch {
    /* best-effort sync */
  }
}

/**
 * Bir Topluluk / Çember grubunun ortak aydınlattığı toplam şehir ve yıldız özetini çeker.
 */
export async function fetchGroupAtlasProgress(
  groupId: string,
): Promise<GroupAtlasProgress | null> {
  if (!groupId) return null;
  try {
    const { data, error } = await supabase.rpc("get_group_atlas_progress", {
      target_group_id: groupId,
    });
    if (error || !data) return null;
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return null;
    return {
      illuminatedTerritories: Number(row.illuminated_territories ?? 0),
      totalStars: Number(row.total_stars ?? 0),
      contributors: Number(row.contributing_members ?? 0),
    };
  } catch {
    return null;
  }
}

/**
 * İleride admin panelinden Supabase `awareness_questions_v2` tablosuna eklenen ek soruları çeker.
 */
export async function fetchRemoteQuestionsV2(limit = 50): Promise<
  Array<{
    id: string;
    geography: string;
    territory_id: string;
    kind: string;
    prompt: string;
    payload: Record<string, unknown>;
    explanation: string;
    source_name: string;
    source_url: string;
    difficulty: number;
  }>
> {
  try {
    const { data, error } = await supabase
      .from("awareness_questions_v2")
      .select(
        "id, geography, territory_id, kind, prompt, payload, explanation, source_name, source_url, difficulty",
      )
      .eq("is_active", true)
      .limit(limit);
    if (error || !Array.isArray(data)) return [];
    return data.map((r) => ({
      ...r,
      payload:
        r.payload && typeof r.payload === "object" && !Array.isArray(r.payload)
          ? (r.payload as Record<string, unknown>)
          : {},
    }));
  } catch {
    return [];
  }
}
