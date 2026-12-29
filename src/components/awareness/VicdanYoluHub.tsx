"use client";

import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { useAuthStore } from "@/store/useAuthStore";
import { useJourneyStore } from "@/store/useJourneyStore";
import { recordXpEvent } from "@/lib/xp";
import { downloadVicdanStoryCard } from "@/lib/vicdanStoryCard";
import { getMasterySummary, loadMasteryState } from "@/lib/adaptiveDeckEngine";
import { ALL_COMBINED_QUESTIONS, getAtlasSummary, loadAtlasProgress } from "@/lib/vicdanAtlasData";
import { MEMORY_PAIR_BANK } from "@/lib/vicdanMemoryData";
import type { MiniGameCompletePayload } from "./games/BoykotSecGame";
import {
  BOYCOTT_GAME_POOL,
  CURATED_SOURCES,
  KNOWLEDGE_CARDS,
  MINI_GAMES,
  VICDAN_RANKS,
  defaultVicdanState,
  getLocalDateKey,
  getVicdanRankInfo,
  loadVicdanState,
  saveVicdanState,
  type CuratedSource,
  type KnowledgeCard,
  type MiniGameMeta,
  type VicdanYoluState,
} from "@/lib/vicdanYolu";
import styles from "./VicdanYoluHub.module.css";

const HafizaAtlasiGame = dynamic(() => import("./games/HafizaAtlasiGame"), { ssr: false });
const HaritaDuellosuGame = dynamic(() => import("./games/HaritaDuellosuGame"), { ssr: false });
const BilgiDuellosuGame = dynamic(() => import("./games/BilgiDuellosuGame"), { ssr: false });
const KesifAntrenmaniGame = dynamic(() => import("./games/KesifAntrenmaniGame"), { ssr: false });
const BoykotSecGame = dynamic(() => import("./games/BoykotSecGame"), { ssr: false });
const HafizaGame = dynamic(() => import("./games/HafizaGame"), { ssr: false });
const AdamAsmacaGame = dynamic(() => import("./games/AdamAsmacaGame"), { ssr: false });
const BirlestirmeGame = dynamic(() => import("./games/BirlestirmeGame"), { ssr: false });
const PuzzleGame = dynamic(() => import("./games/PuzzleGame"), { ssr: false });

type HubTab = "games" | "cards" | "sources";
type CardFilter = "all" | "filistin" | "dogu_turkistan";
type SourceFilter = "all" | CuratedSource["kind"];

const DAILY_CHALLENGE_KEY = "sah-vicdan-daily-challenge-v1";
const DAILY_BONUS_XH = 20;

function pickDailySoloGame(dateKey: string): MiniGameMeta {
  const soloPool = MINI_GAMES.filter((g) => g.id !== "duello");
  const pool = soloPool.length > 0 ? soloPool : MINI_GAMES;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length] ?? MINI_GAMES[0];
}

export default function VicdanYoluHub({
  onOpenPanel,
}: {
  onOpenPanel?: (panel: "story" | "actions" | "games") => void;
}) {
  const user = useAuthStore((s) =>
    s.session?.access_token === "mock-token" ? null : s.session?.user ?? null,
  );
  const profileName = useAuthStore((s) => s.profile?.display_name || "SAHİ Üyesi");
  const storeXp = useJourneyStore((s) => s.xp);
  const addXP = useJourneyStore((s) => s.addXP);

  const [state, setState] = useState<VicdanYoluState>(defaultVicdanState);
  const [masteryTick, setMasteryTick] = useState(0);
  const [hubTab, setHubTab] = useState<HubTab>("games");
  const [dailyDoneDate, setDailyDoneDate] = useState<string | null>(null);
  const [cardFilter, setCardFilter] = useState<CardFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [activeGame, setActiveGame] = useState<MiniGameMeta | null>(null);
  const [gameRunKey, setGameRunKey] = useState(0);
  const [lastResult, setLastResult] = useState<{
    rpEarned: number;
    summary: string;
    unlockedCard: KnowledgeCard | null;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const todayKey = useMemo(() => getLocalDateKey(0), []);
  const dailyGame = useMemo(() => pickDailySoloGame(todayKey), [todayKey]);
  const isDailyDone = dailyDoneDate === todayKey;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setState(loadVicdanState());
      try {
        setDailyDoneDate(window.localStorage.getItem(DAILY_CHALLENGE_KEY));
      } catch {
        /* ignore */
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!activeGame) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveGame(null);
        setLastResult(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeGame]);

  const effectiveXh = Math.max(storeXp, state.rp);
  const rankInfo = useMemo(() => getVicdanRankInfo(effectiveXh), [effectiveXh]);
  const questionMastery = useMemo(() => {
    void masteryTick;
    return getMasterySummary(
      ALL_COMBINED_QUESTIONS.map((q) => q.id),
      loadMasteryState(),
    );
  }, [masteryTick]);
  const atlasSummary = useMemo(() => {
    void masteryTick;
    return getAtlasSummary(loadAtlasProgress());
  }, [masteryTick]);

  const filteredCards = useMemo(
    () =>
      KNOWLEDGE_CARDS.filter(
        (c) => cardFilter === "all" || c.geography === cardFilter,
      ),
    [cardFilter],
  );

  const filteredSources = useMemo(
    () =>
      CURATED_SOURCES.filter(
        (s) => sourceFilter === "all" || s.kind === sourceFilter,
      ),
    [sourceFilter],
  );

  const completeMiniGame = useCallback(
    async (game: MiniGameMeta, payload?: MiniGameCompletePayload) => {
      const today = getLocalDateKey(0);
      const yesterday = getLocalDateKey(-1);
      const earnedDailyBonus =
        game.id === dailyGame.id && dailyDoneDate !== today ? DAILY_BONUS_XH : 0;
      const rpAward = (payload?.rpEarned ?? game.rpReward) + earnedDailyBonus;

      const nextStreak =
        state.lastPlayDate === today
          ? state.streak
          : state.lastPlayDate === yesterday
            ? state.streak + 1
            : 1;

      const preferred = payload?.preferredCardId
        ? KNOWLEDGE_CARDS.find(
            (c) => c.id === payload.preferredCardId && !state.unlockedCards.includes(c.id),
          )
        : null;
      const nextCard =
        preferred ??
        KNOWLEDGE_CARDS.find((c) => !state.unlockedCards.includes(c.id)) ??
        null;
      const nextUnlocked = nextCard
        ? [...state.unlockedCards, nextCard.id]
        : state.unlockedCards;

      const prevTier = getVicdanRankInfo(Math.max(storeXp, state.rp)).tierName;
      const nextRp = Math.max(storeXp, state.rp) + rpAward;
      const nextTier = getVicdanRankInfo(nextRp).tierName;

      const nextState: VicdanYoluState = {
        ...state,
        rp: nextRp,
        streak: nextStreak,
        lastPlayDate: today,
        unlockedCards: nextUnlocked,
        gamesPlayed: state.gamesPlayed + 1,
        playedByGame: {
          ...state.playedByGame,
          [game.id]: (state.playedByGame[game.id] ?? 0) + 1,
        },
      };

      setState(nextState);
      saveVicdanState(nextState);

      if (earnedDailyBonus > 0) {
        setDailyDoneDate(today);
        try {
          window.localStorage.setItem(DAILY_CHALLENGE_KEY, today);
        } catch {
          /* ignore */
        }
      }

      // SAHİ birleşik XH + Supabase xp_events entegrasyonu
      addXP(rpAward);
      if (user) {
        await recordXpEvent({
          sourceType: "vicdan_yolu_game",
          sourceId: `${game.id}:${today}:${nextState.gamesPlayed}`,
          label:
            earnedDailyBonus > 0
              ? `Vicdan Yolu · Günün Görevi (${game.title})`
              : `Vicdan Yolu · ${game.title}`,
          amount: rpAward,
        });
      }

      setToast(
        nextTier !== prevTier
          ? `Yeni kademe: ${nextTier}! (+${rpAward} XH)`
          : earnedDailyBonus > 0
            ? `Günün Vicdan Görevi tamamlandı! (+${rpAward} XH)`
            : `+${rpAward} XH kazanıldı`,
      );
      const baseSummary =
        payload?.summary ??
        `${game.title} tamamlandı; XH puanın, günlük serin ve bilgi kartın kaydedildi.`;
      setLastResult({
        rpEarned: rpAward,
        summary:
          earnedDailyBonus > 0
            ? `${baseSummary} Günün Vicdan Görevi bonusu (+${DAILY_BONUS_XH} XH) eklendi.`
            : baseSummary,
        unlockedCard: nextCard,
      });
    },
    [addXP, dailyDoneDate, dailyGame.id, state, storeXp, user],
  );

  const openGameModal = (game: MiniGameMeta) => {
    setLastResult(null);
    setGameRunKey((k) => k + 1);
    setActiveGame(game);
  };

  const closeGameModal = () => {
    setActiveGame(null);
    setLastResult(null);
    setMasteryTick((t) => t + 1);
  };

  const sourceIcon = (kind: CuratedSource["kind"]) => {
    if (kind === "YouTube") return "brand-youtube";
    if (kind === "Instagram") return "brand-instagram";
    return "world";
  };

  const handleShareStory = (gameTitle?: string, summary?: string, unlockedCard?: KnowledgeCard | null) => {
    downloadVicdanStoryCard({
      rankName: rankInfo.fullName,
      rp: effectiveXh,
      streak: state.streak,
      unlockedCount: state.unlockedCards.length,
      totalCards: KNOWLEDGE_CARDS.length,
      gameTitle,
      summary,
      unlockedCard,
    });
    setToast("Story kartı indirildi");
  };

  const buildWhatsappHref = (gameTitle?: string) => {
    const line = gameTitle
      ? `SAHİ World Vicdan Yolu’nda ${gameTitle} tamamladım! Kademem: ${rankInfo.fullName} (${effectiveXh} XH).`
      : `SAHİ World Vicdan Yolu’nda kademem ${rankInfo.fullName} (${effectiveXh} XH · ${state.unlockedCards.length}/${KNOWLEDGE_CARDS.length} bilgi kartı).`;
    const url = typeof window !== "undefined" ? `${window.location.origin}/farkindalik/filistin` : "https://sah-world.vercel.app";
    return `https://wa.me/?text=${encodeURIComponent(`${line}\n${url}`)}`;
  };

  const atlasGame = useMemo(
    () => MINI_GAMES.find((g) => g.id === "atlas") ?? MINI_GAMES[0],
    [],
  );
  const mapDuelGame = useMemo(
    () => MINI_GAMES.find((g) => g.id === "harita-duello") ?? MINI_GAMES[1] ?? MINI_GAMES[0],
    [],
  );

  return (
    <div className={styles.hub}>
      {/* 1. KOMPAKT HERO & BİLİNÇ KADEMESİ */}
      <section className={styles.heroBanner}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>
            <AppIcon name="map-2" /> VİCDAN YOLU · BİL &amp; İHYA ET
          </span>
          <h2 className={styles.heroTitle}>Gölgedeki Şehirleri Bilgiyle Aydınlat</h2>
          <p className={styles.heroDesc}>
            150 kaynaklı soru, 4 etkileşim formatı ve 25 şehirlik Keşif Sisi haritasıyla Filistin, Doğu Türkistan, Bosna, Arakan ve Sudan hafızasını tekrarsız keşfet.
          </p>
          <div className={styles.heroCtaRow}>
            <button
              type="button"
              className={styles.heroPrimaryCta}
              onClick={() => openGameModal(atlasGame)}
            >
              <AppIcon name="map-2" />
              <span>Hafıza Atlasını Aç ({atlasSummary.illuminated}/{atlasSummary.total})</span>
            </button>
            <button
              type="button"
              className={styles.heroSecondaryCta}
              onClick={() => openGameModal(mapDuelGame)}
            >
              <AppIcon name="swords" />
              <span>1v1 Harita Düellosu</span>
            </button>
          </div>
        </div>

        <aside className={styles.rankCard} aria-label="Vicdan Yolu ilerleme özeti">
          <div className={styles.rankTop}>
            <div className={styles.rankEmblem}>
              <AppIcon name={rankInfo.icon} />
            </div>
            <div>
              <div className={styles.rankLabel}>BİLİNÇ KADEMESİ</div>
              <div className={styles.rankName}>{rankInfo.fullName}</div>
            </div>
            <span className={styles.rpPill}>{effectiveXh} XH</span>
          </div>

          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${rankInfo.progressPct}%` }} />
          </div>
          <div className={styles.progressMeta}>
            <span>{rankInfo.remainingText}</span>
            <span className={styles.syncBadge}>
              {user ? "XH Eşitli" : "Yerel Kayıt"}
            </span>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.statBox}>
              <strong>{state.streak}</strong>
              <span>Seri</span>
            </div>
            <div className={styles.statBox}>
              <strong>
                {state.unlockedCards.length}/{KNOWLEDGE_CARDS.length}
              </strong>
              <span>Kart</span>
            </div>
            <div className={styles.statBox}>
              <strong>{state.gamesPlayed}</strong>
              <span>Oyun</span>
            </div>
          </div>

          <div className={styles.rankActions}>
            <button
              type="button"
              className={styles.rankShareBtn}
              onClick={() => handleShareStory()}
            >
              <AppIcon name="photo" /> Story Kartı
            </button>
            <a
              href={buildWhatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.rankShareBtn}
            >
              <AppIcon name="brand-whatsapp" /> Paylaş
            </a>
          </div>
        </aside>
      </section>

      {/* 2. VİTRİN: BİL & İHYA ET HARİTA ATLASI + 1v1 HARİTA DÜELLOSU */}
      <section className={styles.flagshipGrid} aria-label="Öne Çıkan Harita Deneyimleri">
        <button
          type="button"
          className={`${styles.flagshipCard} ${styles.flagshipAtlas}`}
          onClick={() => openGameModal(atlasGame)}
        >
          <div className={styles.flagshipTop}>
            <span className={styles.flagshipBadge}>
              <AppIcon name="map-2" /> KEŞİF SİSİ · 25 ŞEHİR
            </span>
            <span className={styles.flagshipRp}>+85 XH</span>
          </div>
          <h3>Hafıza Atlası (Bil &amp; İhya Et)</h3>
          <p>
            Filistin (10), Doğu Türkistan (8) ve Bosna · Arakan · Sudan (7) haritalarında 3 adımlı şehir görevleriyle mühürleri aç.
          </p>
          <div className={styles.flagshipBarWrap}>
            <div className={styles.flagshipBarTrack}>
              <div
                className={styles.flagshipBarFill}
                style={{ width: `${Math.max(4, atlasSummary.pct)}%` }}
              />
            </div>
            <span>
              {atlasSummary.illuminated}/{atlasSummary.total} Şehir Aydınlandı · Haritayı Aç →
            </span>
          </div>
        </button>

        <button
          type="button"
          className={`${styles.flagshipCard} ${styles.flagshipDuel}`}
          onClick={() => openGameModal(mapDuelGame)}
        >
          <div className={styles.flagshipTop}>
            <span className={styles.flagshipBadgeGold}>
              <AppIcon name="swords" /> BİL &amp; FETHET RUHU · 1v1
            </span>
            <span className={styles.flagshipRpGold}>+85 XH</span>
          </div>
          <h3>1v1 Harita Düellosu</h3>
          <p>
            9 şehirlik ortak haritada Açılış Tahmini, Sınır Çatışmaları (Yaklaşık Tahmin Tie-Breaker) ve ♛ Kudüs Merkez Kale Finali!
          </p>
          <div className={styles.flagshipMetaRow}>
            <span>⚡ Anlık Rakip &amp; 4 Haneli Oda</span>
            <strong>Düelloya Başla →</strong>
          </div>
        </button>
      </section>

      {/* 2B. KOMPAKT GÜNÜN VİCDAN GÖREVİ */}
      <section
        className={`${styles.dailyChallenge} ${isDailyDone ? styles.dailyChallengeDone : ""}`}
        aria-label="Günün Vicdan Görevi"
      >
        <div className={styles.dailyChallengeLeft}>
          <span className={styles.dailyIcon}>
            <AppIcon name={isDailyDone ? "circle-check" : dailyGame.icon} />
          </span>
          <div className={styles.dailyBody}>
            <div className={styles.dailyKickerRow}>
              <span className={styles.dailyKicker}>
                {isDailyDone ? "GÜNÜN GÖREVİ TAMAMLANDI" : "GÜNÜN 2 DAKİKALIK VİCDAN GÖREVİ"}
              </span>
              <span className={styles.dailyBonusPill}>
                {isDailyDone ? "✓ Bonus alındı" : `+${DAILY_BONUS_XH} Bonus XH`}
              </span>
            </div>
            <h3>{dailyGame.title}</h3>
            <p>{dailyGame.desc}</p>
          </div>
        </div>
        <button
          type="button"
          className={isDailyDone ? styles.dailyDoneBtn : styles.dailyPlayBtn}
          onClick={() => openGameModal(dailyGame)}
        >
          <span>{isDailyDone ? "Tekrar Oyna" : "Hemen Başla"}</span>
          <AppIcon name={isDailyDone ? "refresh" : "arrow-right"} />
        </button>
      </section>

      {/* 3. 3 SEKMELİ İÇ GEZİNME (Dikey kaydırma duvarını kaldırır) */}
      <div className={styles.innerTabs} role="tablist" aria-label="Vicdan Yolu bölümleri">
        <button
          type="button"
          role="tab"
          aria-selected={hubTab === "games"}
          className={`${styles.innerTabBtn} ${hubTab === "games" ? styles.innerTabBtnActive : ""}`}
          onClick={() => setHubTab("games")}
        >
          <AppIcon name="device-gamepad-2" />
          <span>Oyunlar</span>
          <small>{MINI_GAMES.length}</small>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={hubTab === "cards"}
          className={`${styles.innerTabBtn} ${hubTab === "cards" ? styles.innerTabBtnActive : ""}`}
          onClick={() => setHubTab("cards")}
        >
          <AppIcon name="cards" />
          <span>Kartlar</span>
          <small>{state.unlockedCards.length}/{KNOWLEDGE_CARDS.length}</small>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={hubTab === "sources"}
          className={`${styles.innerTabBtn} ${hubTab === "sources" ? styles.innerTabBtnActive : ""}`}
          onClick={() => setHubTab("sources")}
        >
          <AppIcon name="broadcast" />
          <span>Kanallar</span>
          <small>{CURATED_SOURCES.length}</small>
        </button>
      </div>

      {/* SEKME A: 6 MİNİ OYUN */}
      {hubTab === "games" && (
        <section className={styles.sectionBlock} role="tabpanel" aria-label="Mini Oyunlar">
          <div className={styles.sectionHead}>
            <div>
              <h3>Hafıza Atlası, Düellolar &amp; Mini Oyunlar</h3>
              <p>
                {ALL_COMBINED_QUESTIONS.length} kaynaklı soru ({questionMastery.discovered}/{questionMastery.total} keşfedildi
                {questionMastery.dueReview > 0 ? ` · ${questionMastery.dueReview} pekiştirme` : ""}) · {atlasSummary.illuminated}/{atlasSummary.total} şehir aydınlandı · {MEMORY_PAIR_BANK.length} hafıza çifti · {BOYCOTT_GAME_POOL.length} boykot markası.
              </p>
            </div>
            <div className={styles.tierStrip} aria-label="Lig kademeleri">
              {VICDAN_RANKS.map((rank, i) => (
                <span
                  key={rank.name}
                  className={`${styles.tierChip} ${
                    i === rankInfo.index
                      ? styles.tierChipActive
                      : i < rankInfo.index
                        ? styles.tierChipReached
                        : ""
                  }`}
                >
                  {rank.name}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.gamesGrid}>
            {MINI_GAMES.map((game) => {
              const count = state.playedByGame[game.id] ?? 0;
              const isTodayFeatured = game.id === dailyGame.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  className={`${styles.gameCard} ${isTodayFeatured ? styles.gameCardFeatured : ""}`}
                  onClick={() => openGameModal(game)}
                >
                  <div className={styles.gameTop}>
                    <span className={styles.gameIcon}>
                      <AppIcon name={game.icon} />
                    </span>
                    <span className={styles.gameRp}>
                      +{isTodayFeatured && !isDailyDone ? game.rpReward + DAILY_BONUS_XH : game.rpReward} XH
                    </span>
                  </div>
                  <h4>{game.title}</h4>
                  <p>{game.desc}</p>
                  <div className={styles.gameFoot}>
                    <span className={styles.gameMeta}>
                      {count > 0 ? `${count} kez` : game.duration}
                    </span>
                    <span className={styles.gameCta}>
                      Oyna <AppIcon name="arrow-right" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* SEKME B: BİLGİ KARTI KOLEKSİYONU */}
      {hubTab === "cards" && (
        <section className={styles.sectionBlock} role="tabpanel" aria-label="Bilgi Kartı Koleksiyonu">
          <div className={styles.sectionHead}>
            <div>
              <h3>Bilgi Kartı Koleksiyonu</h3>
              <p>Oyunları tamamladıkça Mazlum Coğrafyalar’daki kaynaklı kartlar açılır.</p>
            </div>
            <div className={styles.filterRow}>
              {(
                [
                  { id: "all", label: "Tümü" },
                  { id: "filistin", label: "Filistin" },
                  { id: "dogu_turkistan", label: "Doğu Türkistan" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`${styles.filterPill} ${cardFilter === f.id ? styles.filterPillActive : ""}`}
                  onClick={() => setCardFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.cardsGrid}>
            {filteredCards.map((card) => {
              const unlocked = state.unlockedCards.includes(card.id);
              if (!unlocked) {
                return (
                  <article key={card.id} className={`${styles.infoCard} ${styles.infoCardLocked}`}>
                    <div className={styles.infoTop}>
                      <span className={styles.regionBadge}>{card.regionLabel}</span>
                      <span className={styles.rarityBadge}>
                        <AppIcon name="lock" /> {card.rarity}
                      </span>
                    </div>
                    <h4>Kilitli Bilgi Kartı</h4>
                    <p>Bir mini oyun tamamladığında bu kaynaklı kart açılacak.</p>
                  </article>
                );
              }
              return (
                <article key={card.id} className={styles.infoCard}>
                  <div className={styles.infoTop}>
                    <span className={styles.regionBadge}>{card.regionLabel}</span>
                    <span className={styles.rarityBadge}>{card.rarity}</span>
                  </div>
                  <h4>{card.title}</h4>
                  <p>{card.summary}</p>
                  <a
                    href={card.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.sourceLink}
                  >
                    {card.sourceName} <AppIcon name="external-link" />
                  </a>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SEKME C: SEÇİLMİŞ BAĞIMSIZ KAYNAKLAR */}
      {hubTab === "sources" && (
        <section className={styles.sectionBlock} role="tabpanel" aria-label="Seçilmiş Bağımsız Kanallar">
          <div className={styles.sectionHead}>
            <div>
              <h3>Seçilmiş Bağımsız Kaynaklar</h3>
              <p>Filistin ve Doğu Türkistan üzerine görsel belge, boykot ve aktivist hesapları.</p>
            </div>
            <div className={styles.filterRow}>
              {(["all", "YouTube", "Instagram", "Web Sitesi"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`${styles.filterPill} ${sourceFilter === k ? styles.filterPillActive : ""}`}
                  onClick={() => setSourceFilter(k)}
                >
                  {k === "all" ? "Tümü" : k}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.sourcesGrid}>
            {filteredSources.map((src) => (
              <a
                key={src.id}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.sourceCard}
              >
                <div className={styles.sourceHead}>
                  <span className={styles.kindChip}>
                    <AppIcon name={sourceIcon(src.kind)} /> {src.kind}
                  </span>
                  <span className={styles.rarityBadge}>{src.region}</span>
                </div>
                <h4>{src.title}</h4>
                <p>{src.note}</p>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* 4. ORTAK OYUN SAHNESİ MODALI (Portal ile her zaman üstte) */}
      {activeGame &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.modalBackdrop}
            role="dialog"
            aria-modal="true"
            aria-labelledby="vy-stage-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeGameModal();
            }}
          >
            <div className={styles.modalShell}>
              <div className={styles.modalHead}>
                <div className={styles.modalTitleWrap}>
                  <span className={styles.rankEmblem}>
                    <AppIcon name={activeGame.icon} />
                  </span>
                  <div>
                    <h3 id="vy-stage-title">{activeGame.title}</h3>
                    <small>{activeGame.subtitle}</small>
                  </div>
                </div>
                <button
                  type="button"
                  className={styles.modalClose}
                  onClick={closeGameModal}
                  aria-label="Kapat"
                >
                  <AppIcon name="x" />
                </button>
              </div>

              <div className={styles.modalBody}>
                {lastResult ? (
                  <>
                    <span className={styles.resultBadge}>
                      <AppIcon name="sparkles" /> +{lastResult.rpEarned} XH Kazanıldı
                    </span>
                    <h4>Tebrikler!</h4>
                    <p>{lastResult.summary}</p>
                    {lastResult.unlockedCard && (
                      <div className={styles.unlockedPreview}>
                        <small>Yeni Bilgi Kartı Açıldı · {lastResult.unlockedCard.regionLabel}</small>
                        <strong>{lastResult.unlockedCard.title}</strong>
                        <p style={{ margin: "0 0 6px" }}>{lastResult.unlockedCard.summary}</p>
                        <a
                          href={lastResult.unlockedCard.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.sourceLink}
                        >
                          {lastResult.unlockedCard.sourceName} <AppIcon name="external-link" />
                        </a>
                      </div>
                    )}
                    <div className={styles.modalActions}>
                      <button
                        type="button"
                        className={styles.primaryBtn}
                        onClick={() => {
                          setLastResult(null);
                          setGameRunKey((k) => k + 1);
                        }}
                      >
                        <AppIcon name="refresh" /> Tekrar Oyna
                      </button>
                      <button
                        type="button"
                        className={styles.ghostBtn}
                        onClick={() =>
                          handleShareStory(
                            activeGame.title,
                            lastResult.summary,
                            lastResult.unlockedCard,
                          )
                        }
                      >
                        <AppIcon name="photo" /> Story Kartı
                      </button>
                      <a
                        href={buildWhatsappHref(activeGame.title)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.ghostBtn}
                      >
                        <AppIcon name="brand-whatsapp" /> WhatsApp
                      </a>
                      {onOpenPanel && (
                        <button
                          type="button"
                          className={styles.ghostBtn}
                          onClick={() => {
                            closeGameModal();
                            onOpenPanel("story");
                          }}
                        >
                          <AppIcon name="book" /> Anlatıyı Oku
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    {activeGame.id === "atlas" && (
                      <HafizaAtlasiGame
                        key={gameRunKey}
                        userId={user?.id}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                    {activeGame.id === "harita-duello" && (
                      <HaritaDuellosuGame
                        key={gameRunKey}
                        playerName={profileName}
                        rankLabel={rankInfo.fullName}
                        userId={user?.id}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                    {activeGame.id === "duello" && (
                      <BilgiDuellosuGame
                        key={gameRunKey}
                        playerName={profileName}
                        rankLabel={rankInfo.fullName}
                        userId={user?.id}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                    {activeGame.id === "kesif" && (
                      <KesifAntrenmaniGame
                        key={gameRunKey}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                    {activeGame.id === "boykot-sec" && (
                      <BoykotSecGame
                        key={gameRunKey}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                    {activeGame.id === "hafiza" && (
                      <HafizaGame
                        key={gameRunKey}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                    {activeGame.id === "adam-asmaca" && (
                      <AdamAsmacaGame
                        key={gameRunKey}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                    {activeGame.id === "birlestirme" && (
                      <BirlestirmeGame
                        key={gameRunKey}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                    {activeGame.id === "puzzle" && (
                      <PuzzleGame
                        key={gameRunKey}
                        onComplete={(p) => void completeMiniGame(activeGame, p)}
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {toast &&
        typeof document !== "undefined" &&
        createPortal(
          <div className={styles.toast} role="status">
            {toast}
          </div>,
          document.body,
        )}
    </div>
  );
}
