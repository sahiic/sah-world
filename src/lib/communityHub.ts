export type CommunityTemplate = {
  id: string;
  name: string;
  description: string;
  icon: string;
  tag: string;
};

export type QuickNudge = {
  id: string;
  emoji: string;
  label: string;
  message: string;
};

export type CircleMemberMetric = {
  user_id: string;
  display_name: string;
  xp: number;
  streak_current: number;
};

export type CircleProgress = {
  totalXp: number;
  targetXp: number;
  percent: number;
  activeStreakMembers: number;
  totalStreakDays: number;
  circleRank: string;
  nextRank: string | null;
};

export const COMMUNITY_TEMPLATES: CommunityTemplate[] = [
  {
    id: "focus-circle",
    name: "Odak & Sınav Çemberi",
    description: "Günde en az 1 odak seansı ve akşam kısa özetle birlikte istikrar kuruyoruz.",
    icon: "target-arrow",
    tag: "En Popüler",
  },
  {
    id: "thirty-day",
    name: "30 Gün İstikrar Halkası",
    description: "Küçük ama her gün tekrarlanan adımlarla 30 günlük sakin ritim çemberi.",
    icon: "flame",
    tag: "Alışkanlık",
  },
  {
    id: "awareness-club",
    name: "Farkındalık & Okuma Grubu",
    description: "Mazlum Coğrafyalar okumaları, Vicdan Yolu düelloları ve ortak hedefler.",
    icon: "world-heart",
    tag: "Birlikte Öğren",
  },
];

export const QUICK_NUDGES: QuickNudge[] = [
  {
    id: "salam",
    emoji: "🌿",
    label: "Hayırlı günler",
    message: "🌿 Hayırlı günler ekip, bugün de küçük bir adımla devam!",
  },
  {
    id: "focus",
    emoji: "🎯",
    label: "Birlikte odaklanalım",
    message: "🎯 25 dakikalık Attention seansına başlıyorum, katılmak isteyen var mı?",
  },
  {
    id: "dua",
    emoji: "🤲",
    label: "Kolay gelsin",
    message: "🤲 Herkese kolaylıklar ve bereketli çalışmalar, duamdasınız.",
  },
  {
    id: "streak",
    emoji: "🔥",
    label: "Seriyi koru",
    message: "🔥 Çember serimiz harika gidiyor, bugünün kaydını unutmayalım!",
  },
];

export function normalizeGroupCode(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
}

export function computeCircleProgress(members: CircleMemberMetric[]): CircleProgress {
  const count = Math.max(1, members.length);
  const totalXp = members.reduce((sum, m) => sum + Math.max(0, Number(m.xp) || 0), 0);
  const activeStreakMembers = members.filter((m) => (Number(m.streak_current) || 0) >= 1).length;
  const totalStreakDays = members.reduce(
    (sum, m) => sum + Math.max(0, Number(m.streak_current) || 0),
    0,
  );

  // Co-op milestone scales naturally with circle size so small & large groups both feel rewarding
  const baseUnit = Math.max(500, count * 350);
  const tier = Math.floor(totalXp / baseUnit);
  const targetXp = (tier + 1) * baseUnit;
  const percent = Math.max(
    4,
    Math.min(100, Math.round((totalXp / Math.max(1, targetXp)) * 100)),
  );

  const ranks = [
    "Tohum Çemberi",
    "Filiz Çemberi",
    "Fidan Çemberi",
    "Gölge Çemberi",
    "Çınar Çemberi",
  ];
  const rankIdx = Math.min(tier, ranks.length - 1);

  return {
    totalXp,
    targetXp,
    percent,
    activeStreakMembers,
    totalStreakDays,
    circleRank: ranks[rankIdx],
    nextRank: rankIdx < ranks.length - 1 ? ranks[rankIdx + 1] : null,
  };
}

export function formatNudgeMessage(targetName: string | null, nudgeText: string): string {
  const cleanText = nudgeText.trim();
  if (!targetName || !targetName.trim()) return cleanText;
  const firstName = targetName.trim().split(/\s+/)[0];
  return `@${firstName} · ${cleanText}`;
}

export function buildWhatsAppInviteUrl(
  groupName: string,
  groupCode: string,
  origin = "https://sahi.btugecerken.com",
): string {
  const safeCode = normalizeGroupCode(groupCode);
  const text = `SAHİ World’de "${groupName}" istikrar çemberimize katıl!\n\nDavet kodu: ${safeCode}\nUygulama: ${origin}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export type QuietLibrarySeat = {
  user_id: string;
  name: string;
  subject: string;
  started_at: string;
};

export const QUIET_LIBRARY_SESSION_KEY = "sah-quiet-library-circle-v1";

export function extractQuietLibrarySeats(
  presenceState: Record<string, Array<Record<string, unknown>>>,
): QuietLibrarySeat[] {
  const seats: QuietLibrarySeat[] = [];
  for (const [key, entries] of Object.entries(presenceState)) {
    const latest = Array.isArray(entries) ? entries[entries.length - 1] : null;
    if (!latest || !latest.focusing) continue;
    seats.push({
      user_id: typeof latest.user_id === "string" ? latest.user_id : key,
      name:
        typeof latest.name === "string" && latest.name.trim()
          ? latest.name.trim()
          : "Üye",
      subject:
        typeof latest.focus_subject === "string" && latest.focus_subject.trim()
          ? latest.focus_subject.trim().slice(0, 42)
          : "Sessiz odak",
      started_at:
        typeof latest.focus_started_at === "string"
          ? latest.focus_started_at
          : new Date().toISOString(),
    });
  }
  return seats;
}

export function formatFocusMinutesElapsed(
  startedAtIso: string,
  nowMs = Date.now(),
): string {
  const startedMs = Date.parse(startedAtIso);
  if (!Number.isFinite(startedMs)) return "az önce";
  const mins = Math.max(1, Math.floor((nowMs - startedMs) / 60000));
  if (mins >= 60) {
    const hours = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem ? `${hours} sa ${rem} dk` : `${hours} sa`;
  }
  return `${mins} dk`;
}

export function friendlyCommunityError(candidate: unknown): string {
  const error = candidate as { code?: string; message?: string };
  const message = error?.message ?? "";
  if (
    error?.code === "42501" ||
    /permission|izin|Oturum gerekli/i.test(message)
  )
    return "Bu işlem için güvenli oturum veya topluluk üyeliği gerekli.";
  if (
    error?.code === "PGRST202" ||
    error?.code === "PGRST205" ||
    /schema cache|Could not find the function|relation .* does not exist/i.test(
      message,
    )
  )
    return "Topluluk hizmeti güncelleniyor. Birkaç saniye sonra yeniden dene.";
  if (/duplicate key|already exists/i.test(message))
    return "Bu topluluğa zaten üyelik kaydın bulunuyor.";
  if (/Failed to fetch|NetworkError|fetch/i.test(message))
    return "Bağlantı kurulamadı. İnternetini kontrol edip yeniden dene.";
  if (message && message.length <= 140) return message;
  return "Topluluk işlemi tamamlanamadı. Lütfen yeniden dene.";
}
