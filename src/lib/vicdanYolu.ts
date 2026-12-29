import { AWARENESS_CONTENT_FALLBACK, type Geography } from "@/lib/awareness";
import { BOYCOTT_ITEMS } from "@/lib/boycottData";

export type MiniGameId =
  | "atlas"
  | "harita-duello"
  | "duello"
  | "kesif"
  | "boykot-sec"
  | "hafiza"
  | "adam-asmaca"
  | "birlestirme"
  | "puzzle";

export type VicdanRank = {
  name: string;
  minRp: number;
  icon: string;
};

export type MiniGameMeta = {
  id: MiniGameId;
  title: string;
  subtitle: string;
  desc: string;
  icon: string;
  rpReward: number;
  duration: string;
};

export type KnowledgeCard = {
  id: string;
  geography: Geography;
  regionLabel: string;
  rarity: "Temel" | "Nadir" | "Efsane";
  title: string;
  summary: string;
  actionCue: string;
  sourceName: string;
  sourceUrl: string;
};

export type CuratedSource = {
  id: string;
  kind: "YouTube" | "Instagram" | "Web Sitesi";
  region: "Filistin" | "Doğu Türkistan" | "Ortak";
  title: string;
  subtitle: string;
  note: string;
  url: string;
};

export type VicdanYoluState = {
  rp: number;
  streak: number;
  lastPlayDate: string | null;
  unlockedCards: string[];
  gamesPlayed: number;
  playedByGame: Partial<Record<MiniGameId, number>>;
  best2048: number;
};

export const VICDAN_STORAGE_KEY = "sah:vicdan-yolu:v1";

export const VICDAN_RANKS: VicdanRank[] = [
  { name: "Tohum", minRp: 0, icon: "plant" },
  { name: "Filiz", minRp: 150, icon: "leaf" },
  { name: "Fidan", minRp: 350, icon: "trees" },
  { name: "Zeytin Dalı", minRp: 650, icon: "feather" },
  { name: "Zeytin Ağacı", minRp: 1050, icon: "shield-check" },
  { name: "Çınar", minRp: 1600, icon: "crown" },
  { name: "Vicdan", minRp: 2300, icon: "sparkles" },
];

export const MINI_GAMES: MiniGameMeta[] = [
  {
    id: "atlas",
    title: "Hafıza Atlası (Bil & İhya Et)",
    subtitle: "25 Şehir · Keşif Sisi · Şehir Mühürleri",
    desc: "Filistin, Doğu Türkistan, Bosna, Arakan ve Sudan haritalarında soruları çözerek gölgedeki şehirleri aydınlat.",
    icon: "map-2",
    rpReward: 85,
    duration: "3 dk",
  },
  {
    id: "harita-duello",
    title: "1v1 Harita Düellosu",
    subtitle: "Bil & Fethet Ruhu · Sınır Çatışması · Kudüs Finali",
    desc: "9 şehirlik ortak haritada Açılış Tahmini, Sınır Çatışmaları ve Merkez Kale Kudüs finaliyle 1v1 yarış.",
    icon: "flag",
    rpReward: 85,
    duration: "2 dk",
  },
  {
    id: "duello",
    title: "Bilgi Düellosu (1v1)",
    subtitle: "Online 1v1 • 4 MCQ + Tahmin Finali",
    desc: "Tekrarsız soru bankası ve 5. turda Bil & Fethet tarzı Yaklaşık Tahmin finaliyle canlı yarış.",
    icon: "swords",
    rpReward: 75,
    duration: "1 dk",
  },
  {
    id: "kesif",
    title: "Karma Keşif Antrenmanı",
    subtitle: "4 Format · Kronoloji · Kaynak · Tahmin",
    desc: "150 kaynaklı sorudan sıfır tekrarla: Çoktan seçmeli, Kronoloji dizme, Kaynak dedektifi ve Tahmin!",
    icon: "compass",
    rpReward: 65,
    duration: "2 dk",
  },
  {
    id: "boykot-sec",
    title: "Boykot Dedektifi",
    subtitle: "5 turluk akıllı tüketim testi",
    desc: "Yanlışlarını hatırlayan akıllı deste ile boykotlu markaları ve yerel alternatifleri öğren.",
    icon: "shopping-cart-off",
    rpReward: 40,
    duration: "1 dk",
  },
  {
    id: "hafiza",
    title: "Hafıza Kartları",
    subtitle: "48 çiftlik havuz · Her tur 6 taze çift",
    desc: "Filistin ve Doğu Türkistan’dan 48 kaynaklı olay, şehir ve kavram çiftini tekrarsız eşleştir.",
    icon: "cards",
    rpReward: 50,
    duration: "2 dk",
  },
  {
    id: "adam-asmaca",
    title: "Zeytin Dalı (Kelime)",
    subtitle: "50 kelime · Türkçe klavye",
    desc: "Çözdüklerini tekrar etmeyen 50 kelimelik havuzda 6 yaprak solmadan şehri veya kavramı aç.",
    icon: "abc",
    rpReward: 45,
    duration: "2 dk",
  },
  {
    id: "birlestirme",
    title: "Zeytin Büyüt (2048)",
    subtitle: "Ok tuşları veya parmak kaydırma",
    desc: "Aynı aşamaları birleştir: Tohum’dan Filiz’e, Fidan’dan Zeytin Ağacı’na büyüt.",
    icon: "layout-grid",
    rpReward: 60,
    duration: "3 dk",
  },
  {
    id: "puzzle",
    title: "Harita & Kültür Puzzle",
    subtitle: "8 özgün sahne · Filistin & D. Türkistan",
    desc: "Kefiye, Kudüs, Yafa, Akka, İydgah, Kariz, Hotan ve On İki Makam bulmacalarını tamamla.",
    icon: "puzzle",
    rpReward: 55,
    duration: "2 dk",
  },
];

// Mazlum Coğrafyalar (AWARENESS_CONTENT_FALLBACK) verilerinden doğrudan türetilen Bilgi Kartları
export const KNOWLEDGE_CARDS: KnowledgeCard[] = AWARENESS_CONTENT_FALLBACK.map(
  (item, idx) => ({
    id: item.id,
    geography: item.geography,
    regionLabel: item.geography === "filistin" ? "Filistin" : "Doğu Türkistan",
    rarity: idx % 5 === 4 ? "Efsane" : idx % 3 === 2 ? "Nadir" : "Temel",
    title: item.sectionTitle,
    summary: item.contentBody,
    actionCue: item.actionCue,
    sourceName: item.sourceName,
    sourceUrl: item.sourceUrl,
  }),
);

// BTÜ Geçerken'de derlenen doğrulanmış bağımsız Filistin & Doğu Türkistan kaynakları
export const CURATED_SOURCES: CuratedSource[] = [
  {
    id: "yt-boykot-dedektifi",
    kind: "YouTube",
    region: "Filistin",
    title: "Boykot Dedektifi",
    subtitle: "Marka & Sermaye İnceleme",
    note: "Küresel markaların sermaye bağlarını ve etik alternatifleri belgelerle inceleyen bağımsız Türkçe kanal.",
    url: "https://www.youtube.com/@boykotdedektifi",
  },
  {
    id: "yt-lets-talk-palestine",
    kind: "YouTube",
    region: "Filistin",
    title: "Let's Talk Palestine",
    subtitle: "Tarih, Hukuk & Podcast",
    note: "Filistin tarihini ve uluslararası hukuku uzman konuklar ve anlaşılır görsel anlatımlarla işleyen bağımsız kanal.",
    url: "https://www.youtube.com/@letstalkpalestine",
  },
  {
    id: "yt-kuzzat-altay",
    kind: "YouTube",
    region: "Doğu Türkistan",
    title: "Kuzzat Altay",
    subtitle: "Bağımsız Uygur Aktivist",
    note: "Doğu Türkistan’daki hak ihlallerini ve küresel şirketlerin zorla çalıştırma bağlarını birinci ağızdan anlatır.",
    url: "https://www.youtube.com/@KuzzatAltay",
  },
  {
    id: "ig-eye-on-palestine",
    kind: "Instagram",
    region: "Filistin",
    title: "@eye.on.palestine",
    subtitle: "Saha & Belge Görselleri",
    note: "Sahadan anlık fotoğraf, video ve tanıklık kayıtlarını filtresiz aktaran geniş takipli bağımsız arşiv.",
    url: "https://www.instagram.com/eye.on.palestine/",
  },
  {
    id: "ig-seen-palestine",
    kind: "Instagram",
    region: "Filistin",
    title: "@seen.palestine",
    subtitle: "Görsel Belgeleme",
    note: "Filistin’deki insan hikâyelerini, direnişi ve günlük yaşamı güçlü görsel anlatımla dünyaya duyuran hesap.",
    url: "https://www.instagram.com/seen.palestine/",
  },
  {
    id: "ig-boykot-dedektifi",
    kind: "Instagram",
    region: "Filistin",
    title: "@boykotdedektifi",
    subtitle: "Bağımsız Boykot Rehberi",
    note: "Ürünlerin boykot durumunu ve alternatiflerini kısa görsel incelemelerle paylaşan Türkçe hesap.",
    url: "https://www.instagram.com/boykotdedektifi/",
  },
  {
    id: "ig-motaz-azaiza",
    kind: "Instagram",
    region: "Filistin",
    title: "@motaz_azaiza",
    subtitle: "Bağımsız Foto Muhabiri",
    note: "Gazze’deki insani krizi ve günlük mücadeleyi kendi objektifinden dünyaya belgeleyen ödüllü foto muhabiri.",
    url: "https://www.instagram.com/motaz_azaiza/",
  },
  {
    id: "ig-kuzzat-altay",
    kind: "Instagram",
    region: "Doğu Türkistan",
    title: "@kuzzat_altay",
    subtitle: "Doğu Türkistan Aktivisti",
    note: "Doğu Türkistan hak ihlallerini ve Uygur diasporasının sesini Türkçe/İngilizce paylaşan aktivist.",
    url: "https://www.instagram.com/kuzzat_altay/",
  },
  {
    id: "ig-hidayet-oguzhan",
    kind: "Instagram",
    region: "Doğu Türkistan",
    title: "@hidayet_oguzhan",
    subtitle: "Hak Savunucusu",
    note: "Doğu Türkistan’daki toplama kampı mağdurlarının hikâyelerini ve belgelerini Türkçe paylaşan hesap.",
    url: "https://www.instagram.com/hidayet_oguzhan/",
  },
  {
    id: "web-boykot-dedektifi",
    kind: "Web Sitesi",
    region: "Filistin",
    title: "Boykot Dedektifi",
    subtitle: "boykotdedektifi.org",
    note: "Marka ve ürünlerin boykot durumunu, sermaye bağlarını ve etik alternatiflerini sorgulama veritabanı.",
    url: "https://boykotdedektifi.org",
  },
  {
    id: "web-kuduste-bugun",
    kind: "Web Sitesi",
    region: "Filistin",
    title: "Kudüste Bugün",
    subtitle: "kudustebugun.com.tr",
    note: "Mescid-i Aksa ve Kudüs’teki yıkım kararları, hak ihlalleri ve tarihi arka plan üzerine Türkçe arşiv.",
    url: "https://kudustebugun.com.tr",
  },
];

// Aşama 2 oyunları için SAHİ'nin mevcut BOYCOTT_ITEMS verisinden hazır havuz
export const BOYCOTT_GAME_POOL = BOYCOTT_ITEMS.filter(
  (item) => item.isActive && item.status === "boykot" && item.alternatives.length > 0,
).map((item) => ({
  id: item.id,
  brandName: item.brandName,
  parentCompany: item.parentCompany,
  alternative: item.alternatives[0].name,
  reason: item.reason,
  sourceUrl: item.sourceUrl,
}));

export const MEMORY_PAIRS = [
  { key: "nekbe", a: "1948", b: "Nekbe (Büyük Felaket)" },
  { key: "kudus", a: "Kudüs", b: "Mescid-i Aksa" },
  { key: "istila", a: "1759", b: "Mançu İstilası (D. Türkistan)" },
  { key: "uygurca", a: "Abduweli Ayup", b: "Uygurca Eğitim Mücadelesi" },
  { key: "sumud", a: "Zeytin Ağacı", b: "Sumud (Sabır ve Sebat)" },
  { key: "anahtar", a: "Demir Anahtar", b: "Dönüş Umudu" },
] as const;

export const HANGMAN_WORDS = [
  { word: "KUDÜS", hint: "Mescid-i Aksa’ya ev sahipliği yapan kadim şehir.", cardId: "p-refugees" },
  { word: "NEKBE", hint: "1948’deki kitlesel yerinden edilme ve büyük felaket.", cardId: "p-nakba" },
  { word: "KAŞGAR", hint: "Doğu Türkistan’ın tarihi İpek Yolu üzerindeki kadim şehri.", cardId: "e-history" },
  { word: "ZEYTİN", hint: "Filistin’de toprağa kök salmanın ve sabrın sembolü ağaç.", cardId: "p-sumud" },
  { word: "KEFİYE", hint: "Balık ağı ve zeytin yaprağı desenli Filistin şalı.", cardId: "p-occupation" },
  { word: "UYGUR", hint: "Doğu Türkistan’ın dili ve kültürüyle kadim Türk halkı.", cardId: "e-documentation" },
  { word: "BOYKOT", hint: "Bilinçli ve sürdürülebilir etik tüketim duruşu.", cardId: "p-gaza" },
] as const;

export const MERGE_TIERS: Record<number, string> = {
  2: "Tohum",
  4: "Filiz",
  8: "Fidan",
  16: "Dal",
  32: "Zeytin",
  64: "Çınar",
  128: "Hafıza",
  256: "Emanet",
  512: "Sumud",
  1024: "Kudüs",
  2048: "Vicdan",
};

export function defaultVicdanState(): VicdanYoluState {
  return {
    rp: 0,
    streak: 0,
    lastPlayDate: null,
    unlockedCards: [],
    gamesPlayed: 0,
    playedByGame: {},
    best2048: 0,
  };
}

export function loadVicdanState(): VicdanYoluState {
  if (typeof window === "undefined") return defaultVicdanState();
  try {
    const raw = localStorage.getItem(VICDAN_STORAGE_KEY);
    if (!raw) return defaultVicdanState();
    const parsed = JSON.parse(raw) as Partial<VicdanYoluState>;
    return {
      ...defaultVicdanState(),
      ...parsed,
      unlockedCards: Array.isArray(parsed.unlockedCards) ? parsed.unlockedCards : [],
      playedByGame: parsed.playedByGame && typeof parsed.playedByGame === "object" ? parsed.playedByGame : {},
    };
  } catch {
    return defaultVicdanState();
  }
}

export function saveVicdanState(next: VicdanYoluState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(VICDAN_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in private browsing.
  }
}

export function getLocalDateKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function getVicdanRankInfo(rp: number) {
  let idx = 0;
  for (let i = 0; i < VICDAN_RANKS.length; i++) {
    if (rp >= VICDAN_RANKS[i].minRp) idx = i;
  }
  const current = VICDAN_RANKS[idx];
  const next = VICDAN_RANKS[idx + 1] ?? null;
  if (!next) {
    return {
      index: idx,
      tierName: current.name,
      fullName: `${current.name} (Zirve)`,
      icon: current.icon,
      progressPct: 100,
      remainingText: "Zirve kademesine ulaştın",
    };
  }
  const span = next.minRp - current.minRp;
  const gained = Math.max(0, rp - current.minRp);
  const ratio = Math.min(1, gained / span);
  const subTier = ratio < 0.34 ? "III" : ratio < 0.67 ? "II" : "I";
  return {
    index: idx,
    tierName: current.name,
    fullName: `${current.name} ${subTier}`,
    icon: current.icon,
    progressPct: Math.round(ratio * 100),
    remainingText: `${next.name} kademesine ${next.minRp - rp} XH`,
  };
}
