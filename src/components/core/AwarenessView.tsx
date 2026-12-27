"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { useAuthStore } from "@/store/useAuthStore";
import { useJourneyStore } from "@/store/useJourneyStore";
import { supabase } from "@/lib/supabase";
import { recordXpEvent } from "@/lib/xp";
import {
  AWARENESS_CONTENT_FALLBACK,
  AWARENESS_SHARE_COPY,
  GEOGRAPHY_META,
  HUMANITARIAN_ORGANIZATIONS,
  type Geography,
} from "@/lib/awareness";
import WeeklyMissions from "@/components/awareness/WeeklyMissions";
import BoycottGuide from "@/components/awareness/BoycottGuide";
import AwarenessTimeline from "@/components/awareness/AwarenessTimeline";
import PrayerWall from "@/components/awareness/PrayerWall";
import WitnessWall from "@/components/awareness/WitnessWall";
import ThirtyDayJourney from "@/components/awareness/ThirtyDayJourney";
import VicdanYoluHub from "@/components/awareness/VicdanYoluHub";
import styles from "./AwarenessModern.module.css";

type Panel = "story" | "games" | "actions";
type ExtraDrawer = "timeline" | "witness" | "prayer" | null;
type EngagementType = "section_read" | "action_opened" | "narrative_completed" | "shared";

const READ_REWARD = 15;
const SHARE_REWARD = 5;

const isApprovedSource = (url: string | null | undefined) =>
  Boolean(
    url &&
      (url.startsWith("https://www.dijitalhafiza.com/") ||
        url.startsWith("https://doguturkistan.dijitalhafiza.com/") ||
        url.startsWith("https://www.trthaber.com/") ||
        url.startsWith("https://boykotdedektifi.com/")),
  );

const shareSlug = (geography: Geography) =>
  geography === "filistin" ? "filistin" : "dogu-turkistan";

export default function AwarenessView({
  onNavigate,
}: {
  onNavigate: (view: string) => void;
}) {
  const user = useAuthStore((state) =>
    state.session?.access_token === "mock-token" ? null : state.session?.user ?? null,
  );
  const addXP = useJourneyStore((state) => state.addXP);
  const xp = useJourneyStore((state) => state.xp);

  const [geography, setGeography] = useState<Geography>("filistin");
  const [panel, setPanel] = useState<Panel>("story");
  const [chapterIndex, setChapterIndex] = useState(0);
  const [extraDrawer, setExtraDrawer] = useState<ExtraDrawer>(null);
  const [content, setContent] = useState(AWARENESS_CONTENT_FALLBACK);
  const [eventKeys, setEventKeys] = useState<Set<string>>(new Set());
  const [userBoycotts, setUserBoycotts] = useState<Set<string>>(new Set());
  const [completedMissions, setCompletedMissions] = useState<Set<string>>(new Set());
  const [journeyDays, setJourneyDays] = useState<Set<number>>(new Set());
  const [shareNotice, setShareNotice] = useState("");
  const awardedKeys = useRef(new Set<string>());

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = async () => {
      const [contentResult, engagementResult] = await Promise.all([
        supabase
          .from("regional_awareness_content")
          .select("*")
          .eq("is_published", true)
          .order("order_index"),
        supabase
          .from("awareness_engagement_log")
          .select("geography, content_id, event_type"),
      ]);
      if (!active) return;

      const reviewedUrls = new Set(AWARENESS_CONTENT_FALLBACK.map((item) => item.sourceUrl));
      const reviewedContent = (contentResult.data ?? []).filter(
        (item) =>
          Boolean(item.section_title && item.content_body && item.source_name) &&
          Number.isFinite(item.display_order) &&
          isApprovedSource(item.source_url) &&
          reviewedUrls.has(item.source_url),
      );
      const hasCompleteJourney =
        reviewedContent.length === AWARENESS_CONTENT_FALLBACK.length &&
        (["filistin", "dogu_turkistan"] as Geography[]).every(
          (key) => reviewedContent.filter((item) => item.geography === key).length === 6,
        );
      if (hasCompleteJourney) {
        setContent(
          reviewedContent.map((item) => ({
            id: item.id,
            geography: item.geography,
            section: item.section,
            sectionTitle: item.section_title,
            contentBody: item.content_body,
            sourceName: item.source_name,
            sourceUrl: item.source_url,
            displayOrder: item.display_order,
            actionCue: item.action_cue,
          })),
        );
      }

      setEventKeys(
        new Set(
          (engagementResult.data ?? []).map(
            (item) => `${item.event_type}:${item.geography}:${item.content_id}`,
          ),
        ),
      );
    };
    void load();
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const read = (key: string): unknown[] => {
        try {
          const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
          return Array.isArray(value) ? value : [];
        } catch {
          return [];
        }
      };
      setUserBoycotts(
        new Set(read("sah:boycotts").filter((v): v is string => typeof v === "string")),
      );
      setCompletedMissions(
        new Set(read("sah:missions").filter((v): v is string => typeof v === "string")),
      );
      setJourneyDays(
        new Set(
          read("sah:journey-days").filter(
            (v): v is number => typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 30,
          ),
        ),
      );
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const logEngagement = useCallback(
    async (
      eventType: EngagementType,
      targetGeography: Geography,
      contentId: string,
      metadata: Record<string, string | number | boolean> = {},
    ) => {
      const key = `${eventType}:${targetGeography}:${contentId}`;
      const isNew = !eventKeys.has(key) && !awardedKeys.current.has(key);
      if (!isNew) return false;
      awardedKeys.current.add(key);
      setEventKeys((current) => new Set(current).add(key));
      if (user) {
        await supabase.from("awareness_engagement_log").upsert(
          {
            user_id: user.id,
            geography: targetGeography,
            content_id: contentId,
            event_type: eventType,
            metadata,
          },
          { onConflict: "user_id,geography,content_id,event_type" },
        );
      }
      return isNew;
    },
    [eventKeys, user],
  );

  const awardOnce = useCallback(
    async (
      eventType: "narrative_completed" | "shared",
      targetGeography: Geography,
      amount: number,
      label: string,
      metadata: Record<string, string | number | boolean> = {},
    ) => {
      const contentId = `${eventType}:${targetGeography}`;
      const isNew = await logEngagement(eventType, targetGeography, contentId, metadata);
      if (!isNew) return;
      addXP(amount);
      await recordXpEvent({
        sourceType: eventType === "shared" ? "awareness_share" : "awareness_read",
        sourceId: contentId,
        label,
        amount,
      });
    },
    [addXP, logEngagement],
  );

  const geographyItems = useMemo(
    () =>
      content
        .filter((item) => item.geography === geography)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [content, geography],
  );

  const safeIndex = Math.min(chapterIndex, Math.max(0, geographyItems.length - 1));
  const activeChapter = geographyItems[safeIndex];
  const readCount = geographyItems.filter((item) =>
    eventKeys.has(`section_read:${geography}:${item.id}`),
  ).length;
  const readPct = geographyItems.length
    ? Math.round((readCount / geographyItems.length) * 100)
    : 0;

  useEffect(() => {
    if (geographyItems.length && readCount === geographyItems.length) {
      const timer = window.setTimeout(() => {
        void awardOnce(
          "narrative_completed",
          geography,
          READ_REWARD,
          `${GEOGRAPHY_META[geography].name} anlatısı tamamlandı`,
          { sections: geographyItems.length },
        );
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [awardOnce, geography, geographyItems.length, readCount]);

  const toggleBoycott = useCallback((itemId: string) => {
    setUserBoycotts((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      try {
        localStorage.setItem("sah:boycotts", JSON.stringify([...next]));
      } catch {}
      return next;
    });
  }, []);

  const completeMission = useCallback(
    (missionId: string) => {
      if (completedMissions.has(missionId) || awardedKeys.current.has(`mission:${missionId}`))
        return;
      awardedKeys.current.add(`mission:${missionId}`);
      setCompletedMissions((prev) => {
        const next = new Set(prev).add(missionId);
        try {
          localStorage.setItem("sah:missions", JSON.stringify([...next]));
        } catch {}
        return next;
      });
      addXP(10);
      void recordXpEvent({
        sourceType: "awareness_mission",
        sourceId: missionId,
        label: "Haftalık görev tamamlandı",
        amount: 10,
      });
    },
    [addXP, completedMissions],
  );

  const completeJourneyDay = useCallback(
    (day: number, xpAmount: number) => {
      if (journeyDays.has(day) || awardedKeys.current.has(`journey:${day}`)) return;
      awardedKeys.current.add(`journey:${day}`);
      setJourneyDays((prev) => {
        const next = new Set(prev).add(day);
        try {
          localStorage.setItem("sah:journey-days", JSON.stringify([...next]));
        } catch {}
        return next;
      });
      addXP(xpAmount);
      void recordXpEvent({
        sourceType: "awareness_journey",
        sourceId: `day-${day}`,
        label: `30 günlük yolculuk: Gün ${day}`,
        amount: xpAmount,
      });
    },
    [addXP, journeyDays],
  );

  const changeGeography = (next: Geography) => {
    setGeography(next);
    setChapterIndex(0);
    setExtraDrawer(null);
  };

  const openPrayer = () => {
    sessionStorage.setItem("sah:mescidim:tab", "dua");
    sessionStorage.setItem("sah:mescidim:occasion", "Sıkıntı");
    onNavigate("mescidim");
  };

  const meta = GEOGRAPHY_META[geography];
  const shareCopy = AWARENESS_SHARE_COPY[geography];

  const share = async (channel: "whatsapp" | "x" | "native" | "copy") => {
    const url = `${window.location.origin}/farkindalik/${shareSlug(geography)}`;
    const text = `${shareCopy.text}\n\nKaynak: ${shareCopy.sourceUrl}`;
    try {
      if (channel === "whatsapp")
        window.open(
          `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
          "_blank",
          "noopener,noreferrer",
        );
      else if (channel === "x")
        window.open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareCopy.text)}&url=${encodeURIComponent(url)}`,
          "_blank",
          "noopener,noreferrer",
        );
      else if (channel === "native" && navigator.share)
        await navigator.share({ title: shareCopy.title, text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShareNotice("Kaynaklı paylaşım metni ve bağlantı kopyalandı.");
      }
      void awardOnce(
        "shared",
        geography,
        SHARE_REWARD,
        `${meta.name} kaynaklı farkındalık paylaşımı`,
        { channel },
      );
    } catch {
      setShareNotice("Paylaşım iptal edildi.");
    }
  };

  const tabs = [
    { id: "story", label: "Öğren", icon: "book" },
    { id: "games", label: "Vicdan Yolu", icon: "device-gamepad-2" },
    { id: "actions", label: "Harekete Geç", icon: "heart-handshake" },
  ] as const;

  const isCurrentRead = activeChapter
    ? eventKeys.has(`section_read:${geography}:${activeChapter.id}`)
    : false;

  const handleMarkRead = () => {
    if (!activeChapter) return;
    void logEngagement("section_read", geography, activeChapter.id, {
      source_url: activeChapter.sourceUrl,
    });
    if (safeIndex < geographyItems.length - 1) {
      setChapterIndex(safeIndex + 1);
    }
  };

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div>
          <span className={styles.kicker}>ANLA · PEKİŞTİR · HAREKETE GEÇ</span>
          <h1 className={styles.title}>Mazlum Coğrafyalar</h1>
        </div>
        <div className={styles.headerTools}>
          <div className={styles.geoSwitch} role="group" aria-label="Coğrafya seçimi">
            {(Object.keys(GEOGRAPHY_META) as Geography[]).map((key) => (
              <button
                key={key}
                type="button"
                className={`${styles.geoBtn} ${geography === key ? styles.geoBtnActive : ""}`}
                aria-pressed={geography === key}
                onClick={() => changeGeography(key)}
              >
                {GEOGRAPHY_META[key].name}
              </button>
            ))}
          </div>
          <span className={styles.xpChip} aria-label={`Toplam ${xp} XH`}>
            <AppIcon name="sparkles" /> {xp.toLocaleString("tr-TR")} XH
          </span>
        </div>
      </header>

      <nav className={styles.tabs} role="tablist" aria-label="Mazlum Coğrafyalar görünümleri">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={panel === tab.id}
            className={`${styles.tabBtn} ${panel === tab.id ? styles.tabBtnActive : ""}`}
            onClick={() => setPanel(tab.id)}
          >
            <AppIcon name={tab.icon} />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {panel === "story" && activeChapter && (
        <>
          <section className={styles.progressStrip} aria-label="Okuma ilerlemesi">
            <div className={styles.progressTop}>
              <strong>
                {meta.name} · Mikro Öğrenme Serisi
              </strong>
              <span>
                {readCount}/{geographyItems.length} bölüm okundu
              </span>
            </div>
            <div className={styles.progressBar}>
              <div className={styles.progressBarFill} style={{ width: `${readPct}%` }} />
            </div>
            <div className={styles.chapterPills} role="tablist" aria-label="Bölümler">
              {geographyItems.map((item, i) => {
                const done = eventKeys.has(`section_read:${geography}:${item.id}`);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={i === safeIndex}
                    className={`${styles.chapterPill} ${i === safeIndex ? styles.chapterPillActive : ""} ${done ? styles.chapterPillRead : ""}`}
                    onClick={() => setChapterIndex(i)}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {done && <AppIcon name="check" />}
                  </button>
                );
              })}
            </div>
          </section>

          <article className={styles.readerCard}>
            <div className={styles.readerMeta}>
              <span className={styles.chapterTag}>
                Bölüm {safeIndex + 1} / {geographyItems.length}
              </span>
              <span className={styles.readTime}>
                <AppIcon name="clock" /> ~1 dk okuma
              </span>
            </div>

            <h2 className={styles.readerTitle}>{activeChapter.sectionTitle}</h2>
            <p className={styles.readerBody}>{activeChapter.contentBody}</p>

            <blockquote className={styles.takeawayBox}>
              {activeChapter.actionCue}
            </blockquote>

            <a
              className={styles.sourceLink}
              href={activeChapter.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <AppIcon name="book-2" />
              <span>Kaynak: {activeChapter.sourceName}</span>
              <AppIcon name="external-link" />
            </a>

            <div className={styles.readerControls}>
              <button
                type="button"
                className={styles.navStepBtn}
                disabled={safeIndex === 0}
                onClick={() => setChapterIndex((i) => Math.max(0, i - 1))}
              >
                <AppIcon name="arrow-left" /> Önceki
              </button>

              <button
                type="button"
                className={`${styles.markReadBtn} ${isCurrentRead ? styles.markReadDone : ""}`}
                onClick={handleMarkRead}
              >
                <AppIcon name={isCurrentRead ? "check" : "bookmark"} />
                <span>
                  {isCurrentRead
                    ? safeIndex < geographyItems.length - 1
                      ? "Okundu · Sonrakine geç"
                      : "Bölüm okundu ✓"
                    : safeIndex < geographyItems.length - 1
                      ? "Okudum ve ilerle"
                      : "Okudum (+15 XH)"}
                </span>
              </button>

              <button
                type="button"
                className={styles.navStepBtn}
                disabled={safeIndex >= geographyItems.length - 1}
                onClick={() =>
                  setChapterIndex((i) => Math.min(geographyItems.length - 1, i + 1))
                }
              >
                Sonraki <AppIcon name="arrow-right" />
              </button>
            </div>
          </article>

          <section className={styles.bridgeBanner}>
            <div>
              <strong>Öğrendiklerini Vicdan Yolu’nda oyunla pekiştir</strong>
              <p>
                Bilgi Düellosu, Zeytin Dalı kelime oyunu, Boykot Seç ve 12 kaynaklı bilgi kartı tek alanda.
              </p>
            </div>
            <button
              type="button"
              className={styles.bridgeBtn}
              onClick={() => setPanel("games")}
            >
              <AppIcon name="device-gamepad-2" />
              <span>Oyunlara geç</span>
            </button>
          </section>

          <div className={styles.extraToolsBar}>
            {(
              [
                ["timeline", "Tarih Çizelgesi", "history"],
                ["witness", "Tanıklıklar", "quote"],
                ["prayer", "Dua Defteri", "heart"],
              ] as const
            ).map(([id, label, icon]) => (
              <button
                key={id}
                type="button"
                className={`${styles.extraToolBtn} ${extraDrawer === id ? styles.extraToolBtnActive : ""}`}
                onClick={() => setExtraDrawer((cur) => (cur === id ? null : id))}
              >
                <AppIcon name={icon} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {extraDrawer === "timeline" && (
            <div className={styles.extraPanel}>
              <AwarenessTimeline key={geography} geography={geography} />
            </div>
          )}
          {extraDrawer === "witness" && (
            <div className={styles.extraPanel}>
              <WitnessWall geography={geography} />
            </div>
          )}
          {extraDrawer === "prayer" && (
            <div className={styles.extraPanel}>
              <PrayerWall geography={geography} />
            </div>
          )}
        </>
      )}

      {panel === "games" && (
        <VicdanYoluHub onOpenPanel={(nextPanel) => setPanel(nextPanel)} />
      )}

      {panel === "actions" && (
        <div className="awareness-action-stack">
          <BoycottGuide userBoycotts={userBoycotts} onToggleBoycott={toggleBoycott} />

          <div className={styles.actionGrid}>
            <article className={styles.actionCard}>
              <h3>Resmî yardım kanalları</h3>
              <p>
                Bağış yapmadan önce kampanya kapsamını, güncelliğini ve alan adını kendin kontrol et.
              </p>
              <div className={styles.orgList}>
                {HUMANITARIAN_ORGANIZATIONS.map((org) => (
                  <a
                    key={org.href}
                    className={styles.orgLink}
                    href={org.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      void logEngagement("action_opened", geography, org.href, {
                        target_url: org.href,
                      })
                    }
                  >
                    <div>
                      <strong>{org.name}</strong>
                      <small>{org.note}</small>
                    </div>
                    <AppIcon name="external-link" />
                  </a>
                ))}
              </div>
            </article>

            <article className={styles.actionCard}>
              <h3>Kaynağı görünür tutarak paylaş</h3>
              <div className={styles.sharePreview}>
                <strong>{shareCopy.title}</strong>
                <p>{shareCopy.text}</p>
              </div>
              <div className={styles.actionBtnRow}>
                <button
                  type="button"
                  className={styles.actionPrimaryBtn}
                  onClick={() => void share("whatsapp")}
                >
                  <AppIcon name="brand-whatsapp" /> WhatsApp
                </button>
                <button
                  type="button"
                  className={styles.actionGhostBtn}
                  onClick={() => void share("copy")}
                >
                  <AppIcon name="copy" /> Metni kopyala
                </button>
                <button
                  type="button"
                  className={styles.actionGhostBtn}
                  onClick={openPrayer}
                >
                  <AppIcon name="building-mosque" /> Dua kütüphanesi
                </button>
                <button
                  type="button"
                  className={styles.actionGhostBtn}
                  onClick={() => setPanel("games")}
                >
                  <AppIcon name="device-gamepad-2" /> Vicdan Yolu
                </button>
              </div>
              {shareNotice && <p className={styles.notice}>{shareNotice}</p>}
            </article>
          </div>

          <details className="awareness-disclosure">
            <summary>
              Haftalık küçük adımlar <span>{completedMissions.size} görev tamamlandı</span>
            </summary>
            <WeeklyMissions
              completedMissions={completedMissions}
              onComplete={completeMission}
            />
          </details>
          <details className="awareness-disclosure">
            <summary>
              30 günlük yolculuk <span>{journeyDays.size}/30 gün</span>
            </summary>
            <ThirtyDayJourney
              completedDays={journeyDays}
              onComplete={completeJourneyDay}
            />
          </details>
        </div>
      )}

      <footer className={styles.footerNote}>
        <AppIcon name="shield-check" />
        <div>
          <strong>Kaynak zinciri görünür.</strong>
          Her olgusal cümlenin kaynağı aynı ekranda yer alır; grafik görüntü kullanılmaz.
        </div>
      </footer>
    </div>
  );
}
