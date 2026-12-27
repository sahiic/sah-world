"use client";

import { useEffect, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { supabase } from "@/lib/supabase";
import {
  DIYANET_CALCULATION_METHOD,
  PRAYER_DEFINITIONS,
  cleanPrayerTime,
  fetchPrayerCalendar,
  fetchPrayerDay,
  formatGregorianDate,
  formatHijriDate,
  formatPrayerCountdown,
  getPrayerPeriod,
  getZonedClock,
  reverseGeocode,
  type PrayerDay,
  type PrayerLocation,
} from "@/lib/prayerTimes";
import { getDailyAsma } from "@/lib/spiritualLibrary";
import { useAuthStore } from "@/store/useAuthStore";
import styles from "./MescidimModern.module.css";

type CalendarView = "closed" | "week" | "month";

const LOCATION_BACKUP_KEY = "sah-prayer-location-v1";
const NOTIFICATION_KEY = "sah-prayer-notifications-v1";
const DEFAULT_LOCATION: PrayerLocation = {
  city: "Bursa",
  country: "Türkiye",
  latitude: null,
  longitude: null,
};

const QUICK_CITIES = ["İstanbul", "Ankara", "Bursa", "İzmir", "Konya"];

export default function PrayerTimes({
  onOpenAsma,
}: {
  reward?: (amount: number, label: string, sourceType: string, sourceId: string) => void;
  onOpenAsma?: () => void;
}) {
  const { user, profile, patchProfile } = useAuthStore();
  const [location, setLocation] = useState<PrayerLocation | null>(null);
  const [selectingLocation, setSelectingLocation] = useState(false);
  const [day, setDay] = useState<PrayerDay | null>(null);
  const [calendar, setCalendar] = useState<PrayerDay[]>([]);
  const [calendarView, setCalendarView] = useState<CalendarView>("closed");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const dailyAsma = getDailyAsma();

  useEffect(() => {
    const profileLocation = profile?.location_city
      ? ({
          city: profile.location_city,
          country: profile.location_country || "Türkiye",
          latitude: profile.location_lat,
          longitude: profile.location_lng,
        } satisfies PrayerLocation)
      : null;
    let backup: PrayerLocation | null = null;
    try {
      backup = JSON.parse(
        window.localStorage.getItem(LOCATION_BACKUP_KEY) || "null",
      ) as PrayerLocation | null;
    } catch {}
    const timer = window.setTimeout(() => {
      setLocation(profileLocation || backup || DEFAULT_LOCATION);
      setSelectingLocation(false);
      setNotificationsEnabled(
        window.localStorage.getItem(NOTIFICATION_KEY) === "1",
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [
    profile?.location_city,
    profile?.location_country,
    profile?.location_lat,
    profile?.location_lng,
  ]);

  useEffect(() => {
    if (!location) return;
    const controller = new AbortController();
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const today = new Date();
        const [todayData, monthData] = await Promise.all([
          fetchPrayerDay(location, today, controller.signal),
          fetchPrayerCalendar(
            location,
            today.getFullYear(),
            today.getMonth() + 1,
            controller.signal,
          ),
        ]);
        setDay(todayData);
        setCalendar(monthData);
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Namaz vakitleri yüklenemedi.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [location]);

  useEffect(() => {
    if (!day) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [day]);

  useEffect(() => {
    if (
      !notificationsEnabled ||
      !day ||
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    )
      return;
    const check = () => {
      const clock = getZonedClock(day.meta.timezone);
      const current = `${String(clock.hour).padStart(2, "0")}:${String(clock.minute).padStart(2, "0")}`;
      const prayer = PRAYER_DEFINITIONS.find(
        (item) => cleanPrayerTime(day.timings[item.key]) === current,
      );
      if (!prayer || prayer.key === "Sunrise") return;
      const notificationId = `sah-prayer-notified-${day.date.gregorian.date}-${prayer.key}`;
      if (window.localStorage.getItem(notificationId)) return;
      window.localStorage.setItem(notificationId, "1");
      new Notification(`SAHİ · ${prayer.label} vakti`, {
        body: `${location?.city || "Konumun"} için ${prayer.label} vakti geldi.`,
        icon: "/favicon.ico",
      });
    };
    check();
    const interval = window.setInterval(check, 30_000);
    return () => window.clearInterval(interval);
  }, [day, location?.city, notificationsEnabled]);

  const saveLocation = async (nextLocation: PrayerLocation) => {
    window.localStorage.setItem(
      LOCATION_BACKUP_KEY,
      JSON.stringify(nextLocation),
    );
    if (user && user.id !== "guest-user-123") {
      const patch = {
        location_city: nextLocation.city,
        location_country: nextLocation.country,
        location_lat: nextLocation.latitude,
        location_lng: nextLocation.longitude,
      };
      const { error: updateError } = await supabase
        .from("profiles")
        .update(patch)
        .eq("id", user.id);
      if (updateError) {
        throw new Error("Konum profiline kaydedilemedi. Lütfen tekrar dene.");
      }
      patchProfile(patch);
    }
    setError("");
    setLocation(nextLocation);
    setSelectingLocation(false);
  };

  const applyCity = async (rawCity: string) => {
    const query = rawCity.trim();
    if (query.length < 2) {
      setError("Lütfen geçerli bir şehir adı yaz.");
      return;
    }
    const [city, enteredCountry] = query.split(",").map((part) => part.trim());
    const candidate: PrayerLocation = {
      city,
      country: enteredCountry || "Türkiye",
      latitude: null,
      longitude: null,
    };
    setLoading(true);
    setError("");
    try {
      await fetchPrayerDay(candidate, new Date(), AbortSignal.timeout(20_000));
      await saveLocation(candidate);
    } catch (searchError) {
      setError(
        searchError instanceof Error
          ? searchError.message
          : "Şehir bulunamadı.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setError(
        "Bu tarayıcı konum paylaşımını desteklemiyor. Şehir aramasını kullanabilirsin.",
      );
      return;
    }
    setLoading(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const latitude = Number(position.coords.latitude.toFixed(5));
          const longitude = Number(position.coords.longitude.toFixed(5));
          const labels = await reverseGeocode(
            latitude,
            longitude,
            AbortSignal.timeout(12_000),
          );
          const candidate: PrayerLocation = { ...labels, latitude, longitude };
          await fetchPrayerDay(candidate, new Date(), AbortSignal.timeout(20_000));
          await saveLocation(candidate);
        } catch (locationError) {
          setError(
            locationError instanceof Error
              ? locationError.message
              : "Konum doğrulanamadı.",
          );
        } finally {
          setLoading(false);
        }
      },
      (geoError) => {
        const message =
          geoError.code === geoError.PERMISSION_DENIED
            ? "Konum izni verilmedi. Şehir adını yazarak devam edebilirsin."
            : "Konum alınamadı. Şehir adını yazarak devam edebilirsin.";
        setError(message);
        setLoading(false);
      },
      { enableHighAccuracy: false, timeout: 12_000, maximumAge: 15 * 60_000 },
    );
  };

  const toggleNotifications = async () => {
    if (typeof Notification === "undefined") {
      setError("Bu tarayıcı bildirimleri desteklemiyor.");
      return;
    }
    if (!notificationsEnabled) {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setError(
          "Bildirim izni verilmedi. Tarayıcı ayarlarından daha sonra açabilirsin.",
        );
        return;
      }
    }
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    window.localStorage.setItem(NOTIFICATION_KEY, next ? "1" : "0");
  };

  if (selectingLocation || !location) {
    return (
      <section className={styles.locationCard} aria-label="Konum seçimi">
        <div className={styles.cardHead}>
          <div>
            <h2>Şehir seç veya konumunu kullan</h2>
            <p>
              Vakitler Diyanet yöntemiyle ({DIYANET_CALCULATION_METHOD}) hesaplanır.
            </p>
          </div>
          {location && (
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => {
                setError("");
                setSelectingLocation(false);
              }}
            >
              Vazgeç
            </button>
          )}
        </div>

        <button
          type="button"
          className={styles.primaryBtn}
          onClick={handleUseMyLocation}
          disabled={loading}
        >
          <AppIcon name="current-location" />{" "}
          {loading ? "Konum doğrulanıyor…" : "Konumumu Kullan (GPS)"}
        </button>

        <form
          className={styles.locationForm}
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get("city") || "");
            void applyCity(q);
          }}
        >
          <label className={styles.searchInputWrap}>
            <AppIcon name="search" />
            <input
              name="city"
              placeholder="Şehir yaz (örn. İstanbul, Konya)"
              aria-label="Şehir ara"
              autoComplete="address-level2"
            />
          </label>
          <button type="submit" className={styles.primaryBtn} disabled={loading}>
            Vakitleri getir
          </button>
        </form>

        <div className={styles.cityPresets} aria-label="Hızlı şehir seçimi">
          {QUICK_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              className={styles.cityChip}
              disabled={loading}
              onClick={() => void applyCity(city)}
            >
              {city}
            </button>
          ))}
        </div>

        {error && (
          <div className={styles.errorBox} role="alert">
            <span>{error}</span>
          </div>
        )}
      </section>
    );
  }

  const period = day
    ? getPrayerPeriod(day, now ? new Date(now) : new Date())
    : null;
  const currentDateIndex = day
    ? calendar.findIndex(
        (item) => item.date.gregorian.date === day.date.gregorian.date,
      )
    : 0;
  const rows =
    calendarView === "week"
      ? calendar.slice(
          Math.max(0, currentDateIndex),
          Math.max(0, currentDateIndex) + 7,
        )
      : calendar;

  const hh = period
    ? String(Math.floor(period.secondsUntilNext / 3600)).padStart(2, "0")
    : "--";
  const mm = period
    ? String(Math.floor((period.secondsUntilNext % 3600) / 60)).padStart(2, "0")
    : "--";
  const ss = period
    ? String(period.secondsUntilNext % 60).padStart(2, "0")
    : "--";

  return (
    <>
      <section className={styles.prayerHero} aria-label="Sıradaki namaz vakti">
        <div className={styles.prayerTopRow}>
          <button
            type="button"
            className={styles.locationPill}
            onClick={() => {
              setError("");
              setSelectingLocation(true);
            }}
          >
            <AppIcon name="map-pin" />
            <span>
              {location.city}, {location.country}
            </span>
            <AppIcon name="chevron-down" />
          </button>

          <button
            type="button"
            className={`${styles.notifyBtn} ${
              notificationsEnabled ? styles.notifyBtnActive : ""
            }`}
            onClick={() => void toggleNotifications()}
          >
            <AppIcon name={notificationsEnabled ? "bell-ringing" : "bell"} />
            <span>{notificationsEnabled ? "Bildirim açık" : "Bildirim al"}</span>
          </button>
        </div>

        {day && (
          <div className={styles.dateMeta}>
            {formatGregorianDate(day)} · {formatHijriDate(day)}
          </div>
        )}

        {error && (
          <div className={styles.errorBox} role="alert">
            <span>{error}</span>
            <button
              type="button"
              className={styles.ghostBtn}
              onClick={() => setLocation({ ...location })}
            >
              Tekrar dene
            </button>
          </div>
        )}

        {loading && !day ? (
          <div className={styles.dateMeta} aria-busy="true">
            Vakitler yükleniyor…
          </div>
        ) : day && period ? (
          <>
            <div className={styles.countdownBlock}>
              <div>
                <span className={styles.nextLabel}>SIRADAKİ VAKİT</span>
                <h2 className={styles.nextTitle}>{period.next.label}</h2>
                <p className={styles.nextSub}>
                  {formatPrayerCountdown(period.secondsUntilNext)} sonra
                </p>
              </div>
              <div className={styles.countdownClock} aria-label="Geri sayım">
                {hh}:{mm}:{ss}
              </div>
            </div>

            <div className={styles.progressWrap}>
              <div className={styles.progressLabels}>
                <span>
                  {period.active.label} → {period.next.label}
                </span>
                <strong>%{Math.round(period.progress * 100)}</strong>
              </div>
              <div
                className={styles.progressTrack}
                role="progressbar"
                aria-valuenow={Math.round(period.progress * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={styles.progressFill}
                  style={{ width: `${Math.round(period.progress * 100)}%` }}
                />
              </div>
            </div>

            <div className={styles.prayerGrid}>
              {PRAYER_DEFINITIONS.map((prayer) => {
                const isNext = period.next.key === prayer.key;
                const isActive = period.active.key === prayer.key && !isNext;
                return (
                  <article
                    key={prayer.key}
                    className={`${styles.prayerCell} ${
                      isNext
                        ? styles.prayerCellNext
                        : isActive
                          ? styles.prayerCellActive
                          : ""
                    }`}
                  >
                    <span className={styles.prayerCellIcon}>
                      <AppIcon name={prayer.icon} />
                    </span>
                    <span className={styles.prayerCellName}>{prayer.label}</span>
                    <strong className={styles.prayerCellTime}>
                      {cleanPrayerTime(day.timings[prayer.key])}
                    </strong>
                    {isNext && (
                      <span className={styles.prayerCellBadge}>Sıradaki</span>
                    )}
                    {isActive && (
                      <span className={styles.prayerCellBadge}>Şu an</span>
                    )}
                  </article>
                );
              })}
            </div>
          </>
        ) : null}
      </section>

      {day && calendar.length > 0 && (
        <section className={styles.card} aria-label="İmsakiye takvimi">
          <div className={styles.cardHead}>
            <div>
              <h2>İmsakiye takvimi</h2>
              <p>Haftalık veya aylık vakitleri ihtiyacın olduğunda aç.</p>
            </div>
            <div className={styles.pillToggleGroup}>
              {(
                [
                  ["closed", "Kapalı"],
                  ["week", "7 Gün"],
                  ["month", "Bu Ay"],
                ] as Array<[CalendarView, string]>
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`${styles.pillToggle} ${
                    calendarView === value ? styles.pillToggleActive : ""
                  }`}
                  onClick={() => setCalendarView(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {calendarView !== "closed" && (
            <div className={styles.tableScroll}>
              <table className={styles.calendarTable}>
                <thead>
                  <tr>
                    <th>Tarih</th>
                    {PRAYER_DEFINITIONS.map((prayer) => (
                      <th key={prayer.key}>{prayer.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const [d, m, y] = row.date.gregorian.date
                      .split("-")
                      .map(Number);
                    const dateLabel = new Intl.DateTimeFormat("tr-TR", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    }).format(new Date(y, m - 1, d));
                    const isToday =
                      row.date.gregorian.date === day.date.gregorian.date;
                    return (
                      <tr
                        key={row.date.gregorian.date}
                        className={isToday ? styles.calendarToday : undefined}
                      >
                        <th>{dateLabel}</th>
                        {PRAYER_DEFINITIONS.map((prayer) => (
                          <td key={prayer.key}>
                            {cleanPrayerTime(row.timings[prayer.key])}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <p className={styles.sourceFootnote}>
            <AppIcon name="info-circle" />
            <span>
              Vakitler Diyanet İşleri Başkanlığı yöntemiyle hesaplanır; yerel
              resmî takvimde 1–2 dakikalık fark olabilir.
            </span>
          </p>
        </section>
      )}

      {onOpenAsma && (
        <button
          type="button"
          className={styles.dailyBridge}
          onClick={onOpenAsma}
        >
          <span className={styles.bridgeLeft}>
            <span className={styles.bridgeArabic} lang="ar" dir="rtl">
              {dailyAsma.arabic}
            </span>
            <span className={styles.bridgeCopy}>
              <strong>Günün Esmâsı · {dailyAsma.transliteration}</strong>
              <small>{dailyAsma.meaning}</small>
            </span>
          </span>
          <span className={styles.bridgeAction}>
            Tefekkür et <AppIcon name="arrow-right" />
          </span>
        </button>
      )}
    </>
  );
}
