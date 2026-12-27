"use client";

import { useCallback, useEffect, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { supabase } from "@/lib/supabase";
import styles from "./AppTourOverlay.module.css";

export type TourStep = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  where: string;
  icon: string;
  targetIds: string[];
};

const TOUR_STEPS: TourStep[] = [
  {
    id: "fidan",
    eyebrow: "1 / 6 · GİRİŞ EKRANI",
    title: "Canlı Fidanın",
    description:
      "Giriş ekranı artık sade: burada sadece fidanın var. Odaklandıkça, günlük yazdıkça ve düzenli adım attıkça fidanın adım adım büyür.",
    where: "Sol üstteki SAHİ logosuna veya hesap menüsündeki Fidanım’a basarak her zaman buraya dönebilirsin.",
    icon: "leaf",
    targetIds: ["brand"],
  },
  {
    id: "focus",
    eyebrow: "2 / 6 · ODAKLANMA",
    title: "Attention (Odak Alanı)",
    description:
      "Dikkat dağıtmadan ders veya iş çalışmak için Pomodoro sayacı, ortam sesleri ve odak geçmişi burada yer alır.",
    where: "Alt çubukta (PC’de sol menüde) ilk sırada: Attention.",
    icon: "target-arrow",
    targetIds: ["nav-focus"],
  },
  {
    id: "mescidim",
    eyebrow: "3 / 6 · MANEVİ MOLA",
    title: "Mekânlar (Mescidim)",
    description:
      "Şehrine göre namaz vakitleri, zikirmatik ve gün içinde kısa manevi durakların tek bir sakin sayfada toplanır.",
    where: "Alt çubukta (PC’de sol menüde) 2. sırada: Mekânlar.",
    icon: "building-mosque",
    targetIds: ["nav-mescidim"],
  },
  {
    id: "journal",
    eyebrow: "4 / 6 · GÜNLÜK & NİYET",
    title: "Günlük",
    description:
      "Sabah niyeti, akşam muhasebesi ve tek dokunuşluk gün izlerini 15 saniyede kaydedebilirsin. Kayıtların yalnızca sana görünür.",
    where: "Alt çubukta 3. sırada: Günlük (veya üstteki yeşil + butonu).",
    icon: "notebook",
    targetIds: ["nav-journal"],
  },
  {
    id: "community-awareness",
    eyebrow: "5 / 6 · BİRLİKTE & FARKINDALIK",
    title: "Topluluklar ve Mazlum Coğrafyalar",
    description:
      "Topluluklar’da arkadaşlarınla ortak istikrar grupları kurabilir; Mazlum Coğrafyalar’da Filistin ve Doğu Türkistan içeriklerini okuyup Vicdan Yolu mini oyunlarını oynayabilirsin.",
    where: "Alt çubukta 4. ve 5. sırada: Topluluklar & Coğrafyalar.",
    icon: "world-heart",
    targetIds: ["nav-community", "nav-awareness"],
  },
  {
    id: "profile",
    eyebrow: "6 / 6 · HESAP & RAPORLAR",
    title: "Hesap Menüsü ve Gelişim Raporlarım",
    description:
      "Profilim, Gelişim Raporlarım, Gece/Aydınlık tema, Hesap ayarları ve bu rehbere her zaman tek dokunuşla ulaşabilirsin.",
    where: "Sağ üstteki hesap ismine / avatarına dokunman yeterli.",
    icon: "user-circle",
    targetIds: ["profile"],
  },
];

const TOUR_STORAGE_PREFIX = "sah-app-tour-v2-done:";

export function hasCompletedTour(profileId: string): boolean {
  try {
    return window.localStorage.getItem(`${TOUR_STORAGE_PREFIX}${profileId}`) === "1";
  } catch {
    return false;
  }
}

export function markTourCompleted(profileId: string): void {
  try {
    window.localStorage.setItem(`${TOUR_STORAGE_PREFIX}${profileId}`, "1");
  } catch {
    /* ignore restricted storage */
  }
}

export default function AppTourOverlay({
  open,
  profileId,
  onClose,
  onCompleteServer,
}: {
  open: boolean;
  profileId: string;
  onClose: () => void;
  onCompleteServer?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const current = TOUR_STEPS[index] ?? TOUR_STEPS[0];

  const finish = useCallback(() => {
    markTourCompleted(profileId);
    if (profileId && profileId !== "guest-user-123") {
      void supabase
        .from("profiles")
        .update({ onboarding_completed: true })
        .eq("id", profileId);
      onCompleteServer?.();
    }
    onClose();
  }, [onClose, onCompleteServer, profileId]);

  useEffect(() => {
    if (!open) return;
    const reset = window.setTimeout(() => setIndex(0), 0);
    return () => window.clearTimeout(reset);
  }, [open]);

  // Live highlight on the real nav/header buttons corresponding to current step
  useEffect(() => {
    if (!open) return;
    const highlighted: Element[] = [];
    for (const id of current.targetIds) {
      document.querySelectorAll(`[data-tour-id="${id}"]`).forEach((el) => {
        el.setAttribute("data-tour-active", "true");
        highlighted.push(el);
      });
    }
    return () => {
      highlighted.forEach((el) => el.removeAttribute("data-tour-active"));
    };
  }, [open, current]);

  // Keyboard navigation (Esc / Left / Right)
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight") {
        if (index < TOUR_STEPS.length - 1) setIndex((i) => i + 1);
        else finish();
      }
      if (e.key === "ArrowLeft" && index > 0) setIndex((i) => i - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [finish, index, open]);

  if (!open) return null;

  const isLast = index === TOUR_STEPS.length - 1;

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onMouseDown={(e) => e.target === e.currentTarget && finish()}
    >
      <section
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="app-tour-title"
      >
        <div className={styles.topRow}>
          <span className={styles.eyebrow}>{current.eyebrow}</span>
          <button
            type="button"
            className={styles.skipBtn}
            onClick={finish}
          >
            Atla
          </button>
        </div>

        <div className={styles.progressTrack} aria-hidden="true">
          {TOUR_STEPS.map((s, i) => (
            <span
              key={s.id}
              className={`${styles.progressDot} ${i <= index ? styles.progressDotActive : ""}`}
            />
          ))}
        </div>

        <div className={styles.iconBadge} aria-hidden="true">
          <AppIcon name={current.icon} />
        </div>

        <h2 id="app-tour-title" className={styles.title}>
          {current.title}
        </h2>
        <p className={styles.desc}>{current.description}</p>

        <div className={styles.whereBox}>
          <AppIcon name="map-pin" />
          <span>{current.where}</span>
        </div>

        <div className={styles.actions}>
          {index > 0 ? (
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              Geri
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            className={styles.nextBtn}
            onClick={() => (isLast ? finish() : setIndex((i) => i + 1))}
          >
            <span>{isLast ? "Başlayalım" : "İleri"}</span>
            <AppIcon name={isLast ? "check" : "arrow-right"} />
          </button>
        </div>
      </section>
    </div>
  );
}
