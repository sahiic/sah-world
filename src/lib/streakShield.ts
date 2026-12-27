export const EMANET_STORAGE_KEY = "sah-emanet-molasi-v1";
export const MONTHLY_EMANET_QUOTA = 2;

export type EmanetShieldState = {
  monthKey: string; // YYYY-MM
  usedDates: string[]; // YYYY-MM-DD[]
};

export function monthKeyFromDate(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function normalizeEmanetState(
  raw: unknown,
  todayKey: string,
): EmanetShieldState {
  const currentMonth = monthKeyFromDate(todayKey);
  if (!raw || typeof raw !== "object") {
    return { monthKey: currentMonth, usedDates: [] };
  }
  const obj = raw as { monthKey?: unknown; usedDates?: unknown };
  if (obj.monthKey !== currentMonth || !Array.isArray(obj.usedDates)) {
    return { monthKey: currentMonth, usedDates: [] };
  }
  const uniqueDates = Array.from(
    new Set(
      obj.usedDates.filter(
        (d): d is string =>
          typeof d === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(d) &&
          monthKeyFromDate(d) === currentMonth,
      ),
    ),
  ).slice(0, MONTHLY_EMANET_QUOTA);

  return { monthKey: currentMonth, usedDates: uniqueDates };
}

export function isEmanetActiveOnDate(
  state: EmanetShieldState,
  dateKey: string,
): boolean {
  return (
    state.monthKey === monthKeyFromDate(dateKey) &&
    state.usedDates.includes(dateKey)
  );
}

export function remainingEmanetQuota(
  state: EmanetShieldState,
  todayKey: string,
): number {
  const normalized = normalizeEmanetState(state, todayKey);
  return Math.max(0, MONTHLY_EMANET_QUOTA - normalized.usedDates.length);
}

export function activateEmanetForToday(
  state: EmanetShieldState,
  todayKey: string,
): { state: EmanetShieldState; changed: boolean } {
  const normalized = normalizeEmanetState(state, todayKey);
  if (normalized.usedDates.includes(todayKey)) {
    return { state: normalized, changed: false };
  }
  if (normalized.usedDates.length >= MONTHLY_EMANET_QUOTA) {
    return { state: normalized, changed: false };
  }
  return {
    state: {
      monthKey: normalized.monthKey,
      usedDates: [...normalized.usedDates, todayKey],
    },
    changed: true,
  };
}

export function deactivateEmanetForToday(
  state: EmanetShieldState,
  todayKey: string,
): { state: EmanetShieldState; changed: boolean } {
  const normalized = normalizeEmanetState(state, todayKey);
  if (!normalized.usedDates.includes(todayKey)) {
    return { state: normalized, changed: false };
  }
  return {
    state: {
      monthKey: normalized.monthKey,
      usedDates: normalized.usedDates.filter((d) => d !== todayKey),
    },
    changed: true,
  };
}

export function loadEmanetState(todayKey: string): EmanetShieldState {
  if (typeof window === "undefined") {
    return { monthKey: monthKeyFromDate(todayKey), usedDates: [] };
  }
  try {
    const raw = window.localStorage.getItem(EMANET_STORAGE_KEY);
    return normalizeEmanetState(raw ? JSON.parse(raw) : null, todayKey);
  } catch {
    return { monthKey: monthKeyFromDate(todayKey), usedDates: [] };
  }
}

export function saveEmanetState(state: EmanetShieldState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(EMANET_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* optional storage */
  }
}
