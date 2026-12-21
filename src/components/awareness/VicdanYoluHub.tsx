"use client";

import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppIcon } from "@/components/ui/AppIcon";
import { useAuthStore } from "@/store/useAuthStore";
import { useJourneyStore } from "@/store/useJourneyStore";
import { recordXpEvent } from "@/lib/xp";
import { downloadVicdanStoryCard } from "@/lib/vicdanStoryCard";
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

const BilgiDuellosuGame = dynamic(() => import("./games/BilgiDuellosuGame"), { ssr: false });
const BoykotSecGame = dynamic(() => import("./games/BoykotSecGame"), { ssr: false });
const HafizaGame = dynamic(() => import("./games/HafizaGame"), { ssr: false });
const AdamAsmacaGame = dynamic(() => import("./games/AdamAsmacaGame"), { ssr: false });
const BirlestirmeGame = dynamic(() => import("./games/BirlestirmeGame"), { ssr: false });
const PuzzleGame = dynamic(() => import("./games/PuzzleGame"), { ssr: false });

type CardFilter = "all" | "filistin" | "dogu_turkistan";
type SourceFilter = "all" | CuratedSource["kind"];

export default function VicdanYoluHub({
  onOpenPanel,
}: {
  onOpenPanel?: (panel: "story" | "actions" | "quiz") => void;
}) {
  const user = useAuthStore((s) =>
    s.session?.access_token === "mock-token" ? null : s.session?.user ?? null,
  );
  const profileName = useAuthStore((s) => s.profile?.display_name || "SAHİ Üyesi");
  const addXP = useJourneyStore((s) => s.addXP);

  const [state, setState] = useState<VicdanYoluState>(defaultVicdanState);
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

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setState(loadVicdanState());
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

  const rankInfo = useMemo(() => getVicdanRankInfo(state.rp), [state.rp]);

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
      const rpAward = payload?.rpEarned ?? game.rpReward;
      const today = getLocalDateKey(0);
      const yesterday = getLocalDateKey(-1);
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

      const prevTier = getVicdanRankInfo(state.rp).tierName;
      const nextRp = state.rp + rpAward;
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

      // SAHİ mevcut XH + Supabase xp_events entegrasyonu
      const xhBonus = 15;
      addXP(xhBonus);
      if (user) {
        await recordXpEvent({
          sourceType: "vicdan_yolu_game",
          sourceId: `${game.id}:${today}:${nextState.gamesPlayed}`,
          label: `Vicdan Yolu · ${game.title}`,
          amount: xhBonus,
        });
      }

      setToast(
        nextTier !== prevTier
          ? `Yeni rütbe: ${nextTier}! (+${rpAward} RP)`
          : `+${rpAward} RP & +${xhBonus} XH kazanıldı`,
      );
      setLastResult({
        rpEarned: rpAward,
        summary:
          payload?.summary ??
          `${game.title} tamamlandı; RP, günlük seri ve bilgi kartı kaydedildi.`,
        unlockedCard: nextCard,
      });
    },
    [addXP, state, user],
  );

  const openGameModal = (game: MiniGameMeta) => {
    setLastResult(null);
    setGameRunKey((k) => k + 1);
    setActiveGame(game);
  };

  const closeGameModal = () => {
    setActiveGame(null);
    setLastResult(null);
  };

  const sourceIcon = (kind: CuratedSource["kind"]) => {
    if (kind === "YouTube") return "brand-youtube";
    if (kind === "Instagram") return "brand-instagram";
    return "world";
  };

  const handleShareStory = (gameTitle?: string, summary?: string, unlockedCard?: KnowledgeCard | null) => {
    downloadVicdanStoryCard({
      rankName: rankInfo.fullName,
      rp: state.rp,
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
      ? `SAHİ World Vicdan Yolu’nda ${gameTitle} tamamladım! Rütbem: ${rankInfo.fullName} (${state.rp} RP).`
      : `SAHİ World Vicdan Yolu’nda rütbem ${rankInfo.fullName} (${state.rp} RP · ${state.unlockedCards.length}/${KNOWLEDGE_CARDS.length} bilgi kartı).`;
    const url = typeof window !== "undefined" ? `${window.location.origin}/farkindalik/filistin` : "https://sah-world.vercel.app";
    return `https://wa.me/?text=${encodeURIComponent(`${line}\n${url}`)}`;
  };

  return (
    <div className={styles.hub}>
      {/* 1. HERO & RANK ÖZETİ */}
      <section className={styles.heroBanner}>
        <div>
          <span className={styles.eyebrow}>
            <AppIcon name="plant" /> VİCDAN YOLU · 6 MİNİ OYUN
          </span>
          <h2 className={styles.heroTitle}>Oynayarak Öğren, Hafızayı Taze Tut</h2>
          <p className={styles.heroDesc}>
            Mazlum Coğrafyalar’daki kaynaklı bilgileri, boykot rehberini ve seçilmiş bağımsız
            kanalları 2 dakikalık mini oyunlarla pekiştir. Üyeliksiz anında oynanır; SAHİ hesabınla
            girdiğinde XH puanların Supabase’e işlenir.
          </p>
        </div>

        <aside className={styles.rankCard} aria-label="Vicdan Yolu ilerleme özeti">
          <div className={styles.rankTop}>
            <div className={styles.rankEmblem}>
              <AppIcon name={rankInfo.icon} />
            </div>
            <div>
              <div className={styles.rankLabel}>MEVCUT RÜTBE</div>
              <div className={styles.rankName}>{rankInfo.fullName}</div>
            </div>
            <span className={styles.rpPill}>{state.rp} RP</span>
          </div>

          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${rankInfo.progressPct}%` }} />
          </div>
          <div className={styles.progressMeta}>
            <span>{rankInfo.remainingText}</span>
            <span className={styles.syncBadge}>
              {user ? "Supabase XH Eşitli" : "Yerel Kayıt"}
            </span>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.statBox}>
              <strong>{state.streak}</strong>
              <span>Günlük Seri</span>
            </div>
            <div className={styles.statBox}>
              <strong>
                {state.unlockedCards.length}/{KNOWLEDGE_CARDS.length}
              </strong>
              <span>Bilgi Kartı</span>
            </div>
            <div className={styles.statBox}>
              <strong>{state.gamesPlayed}</strong>
              <span>Tamamlanan</span>
            </div>
          </div>

          <div className={styles.rankActions}>
            <button
              type="button"
              className={styles.rankShareBtn}
              onClick={() => handleShareStory()}
            >
              <AppIcon name="photo" /> Story Kartı İndir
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

      {/* 2. 5 MİNİ OYUN */}
      <section className={styles.sectionBlock}>
        <div className={styles.sectionHead}>
          <div>
            <h3>Mini Oyunlar &amp; 1v1 Düello</h3>
            <p>
              Boykot havuzunda {BOYCOTT_GAME_POOL.length} doğrulanmış marka ve{" "}
              {KNOWLEDGE_CARDS.length} bilgi kartı oyun motoruna bağlı.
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
            return (
              <button
                key={game.id}
                type="button"
                className={styles.gameCard}
                onClick={() => openGameModal(game)}
              >
                <div className={styles.gameTop}>
                  <span className={styles.gameIcon}>
                    <AppIcon name={game.icon} />
                  </span>
                  <span className={styles.gameRp}>+{game.rpReward} RP</span>
                </div>
                <h4>{game.title}</h4>
                <p>{game.desc}</p>
                <div className={styles.gameFoot}>
                  <span className={styles.gameMeta}>
                    {count > 0 ? `${count} kez oynandı` : game.duration}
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

      {/* 3. BİLGİ KARTI KOLEKSİYONU (MAZLUM COĞRAFYALAR VERİSİNDEN) */}
      <section className={styles.sectionBlock}>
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

      {/* 4. SEÇİLMİŞ BAĞIMSIZ KAYNAKLAR (FİLİSTİN & DOĞU TÜRKİSTAN) */}
      <section className={styles.sectionBlock}>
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

      {/* 5. ORTAK OYUN SAHNESİ MODALI (Portal ile her zaman üstte) */}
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
                      <AppIcon name="sparkles" /> +{lastResult.rpEarned} RP Kazanıldı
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
                    {activeGame.id === "duello" && (
                      <BilgiDuellosuGame
                        key={gameRunKey}
                        playerName={profileName}
                        rankLabel={rankInfo.fullName}
                        userId={user?.id}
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
