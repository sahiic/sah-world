// Keep the latest in-memory snapshot if disk storage is denied/full, and coalesce
// rapid 1-second timer tick writes on mobile to avoid flash/GC thrashing while
// guaranteeing immediate flush on pause/complete/tab-hide.
let pending: { key: string; value: string } | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let lastWriteAt = 0;
let lastWrittenValue = "";
let warning = "";
const listeners = new Set<() => void>();
const WRITE_THROTTLE_MS = 4000;

function report(value: string) {
  if (warning === value) return;
  warning = value;
  listeners.forEach((listener) => listener());
}

function flushNow() {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (!pending) return;
  const item = pending;
  try {
    if (item.value !== lastWrittenValue) {
      localStorage.setItem(item.key, item.value);
      lastWrittenValue = item.value;
      lastWriteAt = Date.now();
    }
    pending = null;
    report("");
  } catch {
    report(
      "Değişiklikler bu sekmede tutuluyor, cihazına kaydedilemiyor. Depolama alanını veya tarayıcı iznini kontrol et; sayfayı kapatma.",
    );
  }
}

let lifecycleBound = false;
function bindLifecycleFlush() {
  if (lifecycleBound || typeof window === "undefined") return;
  lifecycleBound = true;
  const flushOnHide = () => {
    if (document.visibilityState === "hidden") flushNow();
  };
  document.addEventListener("visibilitychange", flushOnHide);
  window.addEventListener("pagehide", flushNow);
}

export const focusStorageStatus = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  snapshot: () => warning,
};

export const focusStorage = {
  getItem(key: string) {
    if (pending?.key === key) return pending.value;
    try {
      return localStorage.getItem(key);
    } catch {
      report(
        "Tarayıcı depolaması açılamadı. Oturum bu sekmede sürer; sayfayı kapatmadan depolama iznini kontrol et.",
      );
      return null;
    }
  },
  setItem(key: string, value: string) {
    if (value === lastWrittenValue && !pending) return;
    bindLifecycleFlush();
    pending = { key, value };

    const now = Date.now();
    const isRoutineTick =
      lastWrittenValue.length > 0 &&
      Math.abs(value.length - lastWrittenValue.length) <= 4 &&
      value.includes('"isRunning":true') &&
      lastWrittenValue.includes('"isRunning":true');

    if (!isRoutineTick || now - lastWriteAt >= WRITE_THROTTLE_MS) {
      flushNow();
      return;
    }

    if (!flushTimer) {
      flushTimer = setTimeout(flushNow, WRITE_THROTTLE_MS - (now - lastWriteAt));
    }
  },
  removeItem(key: string) {
    if (flushTimer) {
      clearTimeout(flushTimer);
      flushTimer = null;
    }
    try {
      localStorage.removeItem(key);
      pending = null;
      lastWrittenValue = "";
      report("");
    } catch {
      report("Cihazdaki odak kaydı kaldırılamadı.");
    }
  },
};
