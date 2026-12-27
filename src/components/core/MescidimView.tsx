"use client";

import { AppIcon } from "@/components/ui/AppIcon";
import { openAppView, selectedValue } from "@/lib/appLocation";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import MescidimLibrary from "./MescidimLibrary";
import MescidimZikir from "./MescidimZikir";
import PrayerTimes from "./PrayerTimes";
import styles from "./MescidimModern.module.css";

const MESCIDIM_TABS = ["vakitler", "zikir", "asma", "dua"] as const;
type MescidimTab = (typeof MESCIDIM_TABS)[number];

const TAB_ITEMS: Array<{ id: MescidimTab; label: string; icon: string }> = [
  { id: "vakitler", label: "Vakitler", icon: "clock" },
  { id: "zikir", label: "Zikir", icon: "refresh" },
  { id: "asma", label: "Esmâ", icon: "sparkles" },
  { id: "dua", label: "Dualar", icon: "book-2" },
];

export default function MescidimView({
  reward,
  notice = "",
}: {
  reward: (amount: number, label: string, sourceType: string, sourceId: string) => void;
  notice?: string;
}) {
  const params = useSearchParams();
  const [legacyTab] = useState<MescidimTab>(() => {
    if (typeof window === "undefined") return "vakitler";
    const requested = sessionStorage.getItem("sah:mescidim:tab");
    if (
      requested === "zikir" ||
      requested === "asma" ||
      requested === "dua"
    ) {
      return requested;
    }
    return "vakitler";
  });

  const urlTab = selectedValue(params.get("tab"), MESCIDIM_TABS, legacyTab);
  const [activeTab, setActiveTab] = useState<MescidimTab>(urlTab);
  const [initialOccasion] = useState(() =>
    typeof window === "undefined"
      ? undefined
      : (sessionStorage.getItem("sah:mescidim:occasion") ?? undefined),
  );

  useEffect(() => {
    setActiveTab(urlTab);
  }, [urlTab]);

  useEffect(() => {
    sessionStorage.removeItem("sah:mescidim:tab");
    sessionStorage.removeItem("sah:mescidim:occasion");
  }, []);

  const selectTab = useCallback((next: MescidimTab) => {
    setActiveTab(next);
    openAppView("mescidim", next);
  }, []);

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <span className={styles.kicker}>
            <span className={styles.kickerIcon} aria-hidden="true">
              <AppIcon name="building-mosque" />
            </span>
            MANEVÎ MOLA
          </span>
          <h1 className={styles.title}>Allah’a en sevimli olan mekânlar</h1>
        </div>
        {notice && (
          <span className={styles.toast} role="status">
            <AppIcon name="check" /> {notice}
          </span>
        )}
      </header>

      <nav
        className={styles.tabs}
        role="tablist"
        aria-label="Mekânlar bölümleri"
      >
        {TAB_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`${styles.tabBtn} ${active ? styles.tabBtnActive : ""}`}
              onClick={() => selectTab(item.id)}
            >
              <AppIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {activeTab === "vakitler" && (
        <PrayerTimes
          reward={reward}
          onOpenAsma={() => selectTab("asma")}
        />
      )}

      {activeTab === "zikir" && <MescidimZikir reward={reward} />}

      {activeTab === "asma" && (
        <MescidimLibrary mode="asma" initialOccasion={initialOccasion} />
      )}

      {activeTab === "dua" && (
        <MescidimLibrary mode="dua" initialOccasion={initialOccasion} />
      )}

      <footer className={styles.footerAyah} aria-label="Günün ayeti">
        <blockquote>
          “Allah’ın mescidlerini ancak Allah’a ve âhiret gününe inanan, namazını
          kılan, zekâtını veren ve yalnız Allah’tan korkup çekinen kimseler imar
          edebilirler.”
        </blockquote>
        <a
          href="https://kuran.diyanet.gov.tr/tefsir/Tevbe-suresi/1253/18-ayet-tefsiri"
          target="_blank"
          rel="noreferrer"
        >
          Tevbe Sûresi, 9:18 · Diyanet Kur’an Yolu Meali{" "}
          <AppIcon name="external-link" />
        </a>
      </footer>
    </div>
  );
}
