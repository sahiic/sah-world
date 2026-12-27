import type { PrayerTimingKey } from "./prayerTimes";

export type FidanAtmospherePhase =
  | "seher"
  | "sabah"
  | "ogle"
  | "ikindi"
  | "aksam"
  | "gece";

export type FidanAtmosphere = {
  phase: FidanAtmospherePhase;
  label: string;
  emoji: string;
  celestial: "moon" | "sun" | "dusk";
  auraInner: string;
  auraOuter: string;
  cardBackground: string;
  note: string;
};

const ATMOSPHERES: Record<FidanAtmospherePhase, FidanAtmosphere> = {
  seher: {
    phase: "seher",
    label: "Seher Vakti",
    emoji: "🌙",
    celestial: "moon",
    auraInner: "#99f6e4",
    auraOuter: "#0f766e",
    cardBackground:
      "radial-gradient(circle at 74% 18%, rgba(153, 246, 228, 0.22) 0%, transparent 46%), linear-gradient(160deg, #071e26 0%, #0b3738 54%, #062120 100%)",
    note: "Seher dinginliğinde ilk niyet köklerini besler.",
  },
  sabah: {
    phase: "sabah",
    label: "Sabah & Kuşluk",
    emoji: "🌅",
    celestial: "sun",
    auraInner: "#fde68a",
    auraOuter: "#10b981",
    cardBackground:
      "radial-gradient(circle at 78% 18%, rgba(253, 230, 138, 0.24) 0%, transparent 48%), linear-gradient(160deg, #0b362b 0%, #0f5240 52%, #082b22 100%)",
    note: "Günün en berrak saatleri · ilk odak bloğu için ideal.",
  },
  ogle: {
    phase: "ogle",
    label: "Öğle Aydınlığı",
    emoji: "☀️",
    celestial: "sun",
    auraInner: "#6ee7b7",
    auraOuter: "#10b981",
    cardBackground:
      "radial-gradient(circle at 50% 22%, rgba(110, 231, 183, 0.24) 0%, transparent 52%), linear-gradient(160deg, #0b3329 0%, #0e4a3b 52%, #082920 100%)",
    note: "Gün ortasında kısa bir odak molası ritmini tazeler.",
  },
  ikindi: {
    phase: "ikindi",
    label: "İkindi Serinliği",
    emoji: "🌤️",
    celestial: "dusk",
    auraInner: "#fcd34d",
    auraOuter: "#059669",
    cardBackground:
      "radial-gradient(circle at 76% 24%, rgba(252, 211, 77, 0.22) 0%, transparent 48%), linear-gradient(160deg, #0c3127 0%, #164838 54%, #0b261e 100%)",
    note: "İkindi serinliğinde yarım kalan işleri sükûnetle toparla.",
  },
  aksam: {
    phase: "aksam",
    label: "Akşam Huzuru",
    emoji: "🌇",
    celestial: "dusk",
    auraInner: "#fbbf24",
    auraOuter: "#0f766e",
    cardBackground:
      "radial-gradient(circle at 75% 22%, rgba(245, 158, 11, 0.2) 0%, transparent 48%), linear-gradient(160deg, #102b27 0%, #153c34 52%, #091f1b 100%)",
    note: "Akşam serinliğinde günün meyvesini tek cümleyle mühürle.",
  },
  gece: {
    phase: "gece",
    label: "Gece Sükûneti",
    emoji: "✨",
    celestial: "moon",
    auraInner: "#a7f3d0",
    auraOuter: "#065f46",
    cardBackground:
      "radial-gradient(circle at 74% 18%, rgba(167, 243, 208, 0.18) 0%, transparent 44%), linear-gradient(160deg, #051815 0%, #0a2a24 54%, #041311 100%)",
    note: "Gece sükûnetinde kısa bir şükür notu zihnini dinlendirir.",
  },
};

export function getFidanAtmosphere(
  hour: number,
  activePrayerKey?: PrayerTimingKey | null,
): FidanAtmosphere {
  if (activePrayerKey) {
    if (activePrayerKey === "Fajr") return ATMOSPHERES.seher;
    if (activePrayerKey === "Sunrise") return ATMOSPHERES.sabah;
    if (activePrayerKey === "Dhuhr") return ATMOSPHERES.ogle;
    if (activePrayerKey === "Asr") return ATMOSPHERES.ikindi;
    if (activePrayerKey === "Maghrib") return ATMOSPHERES.aksam;
    if (activePrayerKey === "Isha") return ATMOSPHERES.gece;
  }

  const safeHour = ((Math.floor(hour) % 24) + 24) % 24;
  if (safeHour >= 4 && safeHour < 7) return ATMOSPHERES.seher;
  if (safeHour >= 7 && safeHour < 12) return ATMOSPHERES.sabah;
  if (safeHour >= 12 && safeHour < 15) return ATMOSPHERES.ogle;
  if (safeHour >= 15 && safeHour < 18) return ATMOSPHERES.ikindi;
  if (safeHour >= 18 && safeHour < 20) return ATMOSPHERES.aksam;
  return ATMOSPHERES.gece;
}
