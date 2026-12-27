"use client";

import EmptyState from "@/components/ui/EmptyState";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AppIcon } from "@/components/ui/AppIcon";
import {
  ASMA_NAMES,
  ASMA_SOURCE,
  DUA_LIBRARY,
  getDailyAsma,
  type AsmaName,
  type DuaCategory,
  type DuaItem,
} from "@/lib/spiritualLibrary";
import { supabase } from "@/lib/supabase";
import { isValidUUID, useJourneyStore } from "@/store/useJourneyStore";
import { useAuthStore } from "@/store/useAuthStore";
import styles from "./MescidimModern.module.css";

type LibraryTab = "asma" | "dua";
type LogResult = {
  journal_entry_id: string;
  journal_content: string;
  xp_awarded: number;
  daily_xp_count: number;
};

const LOCAL_FAVORITES_KEY = "sah-spiritual-favorites-v1";
const DAILY_LIMIT = 3;

export default function MescidimLibrary({
  mode = "asma",
  initialOccasion,
}: {
  mode?: LibraryTab;
  initialOccasion?: string;
}) {
  const state = useSpiritualState();
  const [selected, setSelected] = useState<AsmaName | null>(null);
  const dailyName = getDailyAsma();

  const drawer = selected && (
    <AsmaDrawer
      name={selected}
      reflection={state.reflections[selected.order] || ""}
      favorite={state.favoriteAsma.includes(selected.order)}
      logged={state.loggedToday.includes(`asma:${selected.order}`)}
      onClose={() => setSelected(null)}
      onFavorite={() => void state.toggleAsma(selected.order)}
      onSave={(value) => void state.saveReflection(selected.order, value)}
      onLog={(value) =>
        void state.logToJournal(
          "asma",
          String(selected.order),
          value,
          `${selected.transliteration} tefekkürü`,
        )
      }
    />
  );

  if (mode === "dua") {
    return <DuaLibrary initialOccasion={initialOccasion} state={state} />;
  }

  return (
    <>
      <section className={styles.dailyAsmaHero} aria-label="Günün Esmâsı">
        <div className={styles.dailyAsmaLeft}>
          <span className={styles.nextLabel}>
            GÜNÜN ESMÂSI · {dailyName.order}/99
          </span>
          <h2>{dailyName.transliteration}</h2>
          <p>{dailyName.meaning}</p>
          <blockquote className={styles.dailyAsmaQuote}>
            {dailyName.reflection}
          </blockquote>
          <button
            type="button"
            className={styles.heroWhiteBtn}
            onClick={() => setSelected(dailyName)}
          >
            Tefekkür notu ekle <AppIcon name="arrow-right" />
          </button>
        </div>
        <div className={styles.dailyAsmaMark} lang="ar" dir="rtl">
          {dailyName.arabic}
        </div>
      </section>

      <AsmaLibrary
        dailyName={dailyName}
        state={state}
        onSelect={setSelected}
      />
      {drawer}
    </>
  );
}

function useSpiritualState() {
  const { user } = useAuthStore();
  const journey = useJourneyStore();
  const [favoriteAsma, setFavoriteAsma] = useState<number[]>([]);
  const [favoriteDuas, setFavoriteDuas] = useState<string[]>([]);
  const [reflections, setReflections] = useState<Record<number, string>>({});
  const [loggedToday, setLoggedToday] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let cached: {
        asma?: number[];
        duas?: string[];
        reflections?: Record<number, string>;
        logged?: string[];
        loggedDate?: string;
      } = {};
      try {
        cached = JSON.parse(
          window.localStorage.getItem(LOCAL_FAVORITES_KEY) || "{}",
        );
      } catch {}
      setFavoriteAsma(cached.asma || []);
      setFavoriteDuas(cached.duas || []);
      setReflections(cached.reflections || {});
      setLoggedToday(
        cached.loggedDate === new Date().toLocaleDateString("en-CA")
          ? cached.logged || []
          : [],
      );

      if (!user || !isValidUUID(user.id)) return;
      void Promise.all([
        supabase
          .from("user_asma_reflections")
          .select("asma_order_number,is_favorite,reflection_note")
          .eq("user_id", user.id),
        supabase
          .from("user_dua_favorites")
          .select("dua_id")
          .eq("user_id", user.id),
        supabase
          .from("journal_spiritual_links")
          .select("entry_kind,reference_id")
          .eq("user_id", user.id)
          .eq("entry_date", new Date().toLocaleDateString("en-CA")),
      ]).then(([asmaResult, duaResult, logResult]) => {
        if (!asmaResult.error) {
          const rows = asmaResult.data || [];
          setFavoriteAsma(
            rows
              .filter((row) => row.is_favorite)
              .map((row) => row.asma_order_number),
          );
          setReflections(
            Object.fromEntries(
              rows
                .filter((row) => row.reflection_note)
                .map((row) => [row.asma_order_number, row.reflection_note || ""]),
            ),
          );
        }
        if (!duaResult.error) {
          setFavoriteDuas((duaResult.data || []).map((row) => row.dua_id));
        }
        if (!logResult.error) {
          setLoggedToday(
            (logResult.data || []).map(
              (row) => `${row.entry_kind}:${row.reference_id}`,
            ),
          );
        }
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user]);

  const saveLocal = (next?: {
    asma?: number[];
    duas?: string[];
    reflections?: Record<number, string>;
    logged?: string[];
  }) => {
    const payload = {
      asma: next?.asma ?? favoriteAsma,
      duas: next?.duas ?? favoriteDuas,
      reflections: next?.reflections ?? reflections,
      logged: next?.logged ?? loggedToday,
      loggedDate: new Date().toLocaleDateString("en-CA"),
    };
    window.localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(payload));
  };

  const toggleAsma = async (order: number) => {
    const next = favoriteAsma.includes(order)
      ? favoriteAsma.filter((item) => item !== order)
      : [...favoriteAsma, order];
    setFavoriteAsma(next);
    saveLocal({ asma: next });
    if (user && isValidUUID(user.id)) {
      await supabase.from("user_asma_reflections").upsert(
        {
          user_id: user.id,
          asma_order_number: order,
          is_favorite: next.includes(order),
          reflection_note: reflections[order] || "",
        },
        { onConflict: "user_id,asma_order_number" },
      );
    }
  };

  const saveReflection = async (order: number, value: string) => {
    const next = { ...reflections, [order]: value };
    setReflections(next);
    saveLocal({ reflections: next });
    setNotice("Tefekkür notun kaydedildi.");
    if (user && isValidUUID(user.id)) {
      await supabase.from("user_asma_reflections").upsert(
        {
          user_id: user.id,
          asma_order_number: order,
          is_favorite: favoriteAsma.includes(order),
          reflection_note: value,
        },
        { onConflict: "user_id,asma_order_number" },
      );
    }
  };

  const toggleDua = async (id: string) => {
    const exists = favoriteDuas.includes(id);
    const next = exists
      ? favoriteDuas.filter((item) => item !== id)
      : [...favoriteDuas, id];
    setFavoriteDuas(next);
    saveLocal({ duas: next });
    if (user && isValidUUID(user.id)) {
      if (exists) {
        await supabase
          .from("user_dua_favorites")
          .delete()
          .eq("user_id", user.id)
          .eq("dua_id", id);
      } else {
        await supabase
          .from("user_dua_favorites")
          .insert({ user_id: user.id, dua_id: id });
      }
    }
  };

  const logToJournal = async (
    kind: "asma" | "dua",
    referenceId: string,
    reflection: string,
    label: string,
  ) => {
    const key = `${kind}:${referenceId}`;
    if (loggedToday.includes(key)) {
      setNotice("Bu tefekkür bugün günlüğünde zaten yer alıyor.");
      return;
    }
    let result: LogResult;
    if (user && isValidUUID(user.id)) {
      const { data, error } = await supabase.rpc("log_spiritual_to_journal", {
        target_kind: kind,
        target_reference_id: referenceId,
        reflection_text: reflection || null,
      });
      if (error || !data?.[0]) {
        setNotice("Günlüğe eklenemedi. Lütfen tekrar dene.");
        return;
      }
      result = data[0];
    } else {
      const today = new Date().toLocaleDateString("en-CA");
      const current = journey.journal.find((entry) => entry.date === today);
      const xpCount = loggedToday.length;
      const line = `🕌 ${label}${reflection ? ` — ${reflection}` : ""}`;
      result = {
        journal_entry_id: current?.id || crypto.randomUUID(),
        journal_content: [current?.content, line].filter(Boolean).join("\n\n"),
        xp_awarded: xpCount < DAILY_LIMIT ? 10 : 0,
        daily_xp_count: Math.min(DAILY_LIMIT, xpCount + 1),
      };
    }
    const today = new Date().toLocaleDateString("en-CA");
    const current = journey.journal.find(
      (entry) => entry.id === result.journal_entry_id || entry.date === today,
    );
    journey.upsertJournalLocal({
      id: result.journal_entry_id,
      date: today,
      mood: current?.mood ?? 3,
      energy: current?.energy ?? 7,
      stress: current?.stress ?? 3,
      sleep: current?.sleep,
      content: result.journal_content,
      moments: current?.moments ?? [],
      selfNote: current?.selfNote ?? "",
      tags: [...new Set([...(current?.tags ?? []), "mescidim"])],
      createdAt: current?.createdAt ?? new Date().toISOString(),
    });
    window.dispatchEvent(new Event("sah:activity-changed"));
    if (result.xp_awarded) journey.addXP(result.xp_awarded);
    const next = [...loggedToday, key];
    setLoggedToday(next);
    saveLocal({ logged: next });
    setNotice(
      result.xp_awarded
        ? `Günlüğüne eklendi · +${result.xp_awarded} XH`
        : "Günlüğüne eklendi · günlük XH sınırına ulaştın",
    );
  };

  return {
    favoriteAsma,
    favoriteDuas,
    reflections,
    loggedToday,
    notice,
    setNotice,
    toggleAsma,
    saveReflection,
    toggleDua,
    logToJournal,
  };
}

function AsmaLibrary({
  dailyName,
  state,
  onSelect,
}: {
  dailyName: AsmaName;
  state: ReturnType<typeof useSpiritualState>;
  onSelect: (name: AsmaName) => void;
}) {
  const [search, setSearch] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const normalized = search.toLocaleLowerCase("tr-TR");
  const names = ASMA_NAMES.filter(
    (name) =>
      (!favoritesOnly || state.favoriteAsma.includes(name.order)) &&
      (!normalized ||
        `${name.transliteration} ${name.meaning}`
          .toLocaleLowerCase("tr-TR")
          .includes(normalized)),
  );
  const isPreview = !expanded && !normalized && !favoritesOnly;
  const visibleNames = isPreview
    ? [dailyName, ...names.filter((n) => n.order !== dailyName.order)].slice(
        0,
        12,
      )
    : names;

  return (
    <section className={styles.card} aria-label="99 Esmâü’l Hüsnâ">
      <div className={styles.cardHead}>
        <div>
          <h2>Esmâü’l Hüsnâ (99 İsim)</h2>
          <p>Bir isme dokun, anlamını oku ve günlüğüne tefekkür notu bırak.</p>
        </div>
        <a
          href={ASMA_SOURCE.url}
          target="_blank"
          rel="noreferrer"
          className={styles.sourceLink}
        >
          Kaynak notu <AppIcon name="external-link" />
        </a>
      </div>

      <div className={styles.toolbar}>
        <label className={styles.searchInputWrap}>
          <AppIcon name="search" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="İsim veya anlam ara…"
            aria-label="Esmâ ara"
          />
        </label>
        <button
          type="button"
          className={`${styles.filterChip} ${
            favoritesOnly ? styles.filterChipActive : ""
          }`}
          onClick={() => setFavoritesOnly((v) => !v)}
        >
          <AppIcon name="heart" /> Favorilerim ({state.favoriteAsma.length})
        </button>
      </div>

      {state.notice && (
        <div className={styles.noticeBar} role="status">
          <AppIcon name="check" /> {state.notice}
        </div>
      )}

      <div id="mescidim-asma-results" className={styles.asmaGrid}>
        {visibleNames.map((name) => {
          const isFav = state.favoriteAsma.includes(name.order);
          const isDaily = name.order === dailyName.order;
          return (
            <article
              key={name.order}
              className={`${styles.asmaCard} ${
                isDaily ? styles.asmaCardDaily : ""
              }`}
            >
              <button
                type="button"
                className={styles.asmaCardBtn}
                onClick={() => onSelect(name)}
              >
                <span className={styles.asmaOrder}>
                  {name.order} {isDaily ? "· Bugün" : ""}
                </span>
                <strong className={styles.asmaArabic} lang="ar" dir="rtl">
                  {name.arabic}
                </strong>
                <h3>{name.transliteration}</h3>
                <p>{name.meaning}</p>
              </button>
              <button
                type="button"
                aria-label={`${name.transliteration} favori`}
                className={`${styles.favBtn} ${
                  isFav ? styles.favBtnActive : ""
                }`}
                onClick={() => void state.toggleAsma(name.order)}
              >
                <AppIcon name="heart" />
              </button>
            </article>
          );
        })}
      </div>

      {!normalized && !favoritesOnly && (
        <button
          type="button"
          className={styles.ghostBtn}
          aria-expanded={expanded}
          aria-controls="mescidim-asma-results"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Seçkiye dön" : "99 ismin tamamını göster"}{" "}
          <AppIcon name={expanded ? "chevron-up" : "chevron-down"} />
        </button>
      )}

      {names.length === 0 && (
        <EmptyState
          icon="search"
          title="Aramana uyan bir isim bulunamadı."
          description="Arama kelimeni veya favori filtresini değiştirebilirsin."
        />
      )}
    </section>
  );
}

function AsmaDrawer({
  name,
  reflection,
  favorite,
  logged,
  onClose,
  onFavorite,
  onSave,
  onLog,
}: {
  name: AsmaName;
  reflection: string;
  favorite: boolean;
  logged: boolean;
  onClose: () => void;
  onFavorite: () => void;
  onSave: (value: string) => void;
  onLog: (value: string) => void;
}) {
  const [value, setValue] = useState(reflection);
  return createPortal(
    <div className="spiritual-drawer-backdrop" onMouseDown={onClose}>
      <aside
        className="spiritual-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={name.transliteration}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <span>{name.order}/99</span>
          <div>
            <button
              type="button"
              aria-label="Favoriye ekle"
              className={favorite ? "active" : ""}
              onClick={onFavorite}
            >
              <AppIcon name="heart" />
            </button>
            <button type="button" aria-label="Kapat" onClick={onClose}>
              <AppIcon name="x" />
            </button>
          </div>
        </header>
        <div className="asma-detail-mark" lang="ar" dir="rtl">
          {name.arabic}
        </div>
        <span className="eyebrow">ESMÂÜ’L HÜSNÂ</span>
        <h2>{name.transliteration}</h2>
        <h3>{name.meaning}</h3>
        <p>{name.reflection}</p>
        <div className="source-assurance">
          <AppIcon name="shield-check" />
          <span>
            <strong>Kaynak yaklaşımı</strong>
            {ASMA_SOURCE.note}
          </span>
        </div>
        <label>
          <span>Kendi tefekkür notun</span>
          <textarea
            rows={5}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Bu ismin bugün sende uyandırdığı düşünce…"
          />
        </label>
        <div className="spiritual-drawer-actions">
          <button
            type="button"
            onClick={() => onSave(value)}
            className="ghost-button"
          >
            Notu kaydet
          </button>
          <button
            type="button"
            onClick={() => onLog(value)}
            disabled={logged}
            className="primary-button"
          >
            <AppIcon name="notebook" />{" "}
            {logged ? "Bugün günlüğünde" : "Günlüğe ekle"}
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
}

function DuaLibrary({
  initialOccasion,
  state,
}: {
  initialOccasion?: string;
  state: ReturnType<typeof useSpiritualState>;
}) {
  const [category, setCategory] = useState<"Tümü" | DuaCategory>("Tümü");
  const [occasion, setOccasion] = useState(
    initialOccasion && DUA_LIBRARY.some((item) => item.occasion === initialOccasion)
      ? initialOccasion
      : "Tümü",
  );
  const [query, setQuery] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [showArabic, setShowArabic] = useState(true);
  const [amin, setAmin] = useState<string[]>([]);
  const [copyMsg, setCopyMsg] = useState("");

  const categories: Array<"Tümü" | DuaCategory> = [
    "Tümü",
    "Kuran’dan Dualar",
    "Hadislerden Dualar",
    "Sahabeye Öğretilen Dualar",
  ];
  const occasions = [
    "Tümü",
    ...Array.from(new Set(DUA_LIBRARY.map((item) => item.occasion))),
  ];
  const normalized = query.toLocaleLowerCase("tr-TR");

  const duas = useMemo(
    () =>
      DUA_LIBRARY.filter(
        (dua) =>
          (category === "Tümü" || dua.category === category) &&
          (occasion === "Tümü" || dua.occasion === occasion) &&
          (!favoritesOnly || state.favoriteDuas.includes(dua.id)) &&
          (!normalized ||
            `${dua.title} ${dua.meaning} ${dua.source}`
              .toLocaleLowerCase("tr-TR")
              .includes(normalized)),
      ),
    [category, occasion, favoritesOnly, normalized, state.favoriteDuas],
  );

  const copyDua = async (dua: DuaItem) => {
    try {
      await navigator.clipboard.writeText(
        `${dua.title}\n\n${dua.arabic}\n\n“${dua.meaning}”\n— ${dua.source}`,
      );
      setCopyMsg(`“${dua.title}” kopyalandı.`);
      window.setTimeout(() => setCopyMsg(""), 2600);
    } catch {
      setCopyMsg("Kopyalanamadı, metni seçerek kopyalayabilirsin.");
    }
  };

  return (
    <section className={styles.card} aria-label="Kaynaklı Dua Kütüphanesi">
      <div className={styles.cardHead}>
        <div>
          <h2>Kaynaklı Dua Kütüphanesi</h2>
          <p>
            Kur’an âyetleri ve sahih hadis künyeleriyle ({DUA_LIBRARY.length}{" "}
            dua).
          </p>
        </div>
        <button
          type="button"
          className={`${styles.filterChip} ${
            showArabic ? styles.filterChipActive : ""
          }`}
          onClick={() => setShowArabic((v) => !v)}
        >
          Arapça: {showArabic ? "Açık" : "Gizli"}
        </button>
      </div>

      <div className={styles.toolbar}>
        <label className={styles.searchInputWrap}>
          <AppIcon name="search" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Dua, konu veya kaynak ara…"
            aria-label="Dua ara"
          />
        </label>
        <button
          type="button"
          className={`${styles.filterChip} ${
            favoritesOnly ? styles.filterChipActive : ""
          }`}
          onClick={() => setFavoritesOnly((v) => !v)}
        >
          <AppIcon name="heart" /> Favorilerim ({state.favoriteDuas.length})
        </button>
      </div>

      <div className={styles.filterRow} aria-label="Dua kaynağı">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            className={`${styles.filterChip} ${
              category === item ? styles.filterChipActive : ""
            }`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className={styles.filterRow} aria-label="Dua konusu">
        {occasions.map((item) => (
          <button
            key={item}
            type="button"
            className={`${styles.filterChip} ${
              occasion === item ? styles.filterChipActive : ""
            }`}
            onClick={() => setOccasion(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {(state.notice || copyMsg) && (
        <div className={styles.noticeBar} role="status">
          <AppIcon name="check" /> {copyMsg || state.notice}
        </div>
      )}

      <div id="mescidim-dua-results" className={styles.duaList}>
        {duas.map((dua) => {
          const isFav = state.favoriteDuas.includes(dua.id);
          const isLogged = state.loggedToday.includes(`dua:${dua.id}`);
          const isAmin = amin.includes(dua.id);
          return (
            <article key={dua.id} className={styles.duaCard}>
              <div className={styles.duaCardTop}>
                <div className={styles.duaTags}>
                  <span className={styles.duaTag}>{dua.occasion}</span>
                  <span className={styles.duaTag}>{dua.category}</span>
                </div>
                <button
                  type="button"
                  aria-label={`${dua.title} favori`}
                  className={`${styles.duaFavBtn} ${
                    isFav ? styles.favBtnActive : ""
                  }`}
                  onClick={() => void state.toggleDua(dua.id)}
                >
                  <AppIcon name="heart" />
                </button>
              </div>

              <h3>{dua.title}</h3>

              {showArabic && (
                <blockquote className={styles.duaArabic} lang="ar" dir="rtl">
                  {dua.arabic}
                </blockquote>
              )}

              <p className={styles.duaMeaning}>{dua.meaning}</p>

              <div className={styles.duaContext}>
                <AppIcon name="bulb" />
                <span>{dua.context}</span>
              </div>

              <footer className={styles.duaFooter}>
                <a
                  href={dua.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.sourceLink}
                >
                  <AppIcon name="external-link" /> {dua.source}
                </a>
                <div className={styles.duaActions}>
                  <button
                    type="button"
                    className={`${styles.miniActionBtn} ${
                      isAmin ? styles.miniActionBtnActive : ""
                    }`}
                    onClick={() =>
                      setAmin((cur) =>
                        cur.includes(dua.id)
                          ? cur.filter((id) => id !== dua.id)
                          : [...cur, dua.id],
                      )
                    }
                  >
                    <AppIcon name="sparkles" /> {isAmin ? "Âmin" : "Âmin de"}
                  </button>
                  <button
                    type="button"
                    className={styles.miniActionBtn}
                    onClick={() => void copyDua(dua)}
                  >
                    <AppIcon name="copy" /> Kopyala
                  </button>
                  <button
                    type="button"
                    className={styles.miniActionBtn}
                    disabled={isLogged}
                    onClick={() =>
                      void state.logToJournal(
                        "dua",
                        dua.id,
                        "",
                        `${dua.title}${
                          dua.title.toLocaleLowerCase("tr-TR").endsWith("duası")
                            ? ""
                            : " duası"
                        } okundu`,
                      )
                    }
                  >
                    <AppIcon name="notebook" />{" "}
                    {isLogged ? "Günlükte" : "Günlüğe ekle"}
                  </button>
                </div>
              </footer>
            </article>
          );
        })}
      </div>

      {duas.length === 0 && (
        <EmptyState
          icon="search"
          title="Bu filtrelerde bir dua bulunamadı."
          description="Arama kelimeni veya seçili filtreleri değiştirebilirsin."
        />
      )}

      <p className={styles.sourceFootnote}>
        <AppIcon name="info-circle" />
        <span>
          Günlüğe eklenen ilk {DAILY_LIMIT} farklı manevî kayıt günde 10’ar XH
          kazandırır.
        </span>
      </p>
    </section>
  );
}
