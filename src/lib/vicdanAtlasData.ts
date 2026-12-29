import {
  VICDAN_QUESTION_BANK,
  type TerritoryId,
  type VicdanQuestion,
} from "./vicdanQuestionBank";
import {
  WORLD_EXPANSION_QUESTIONS,
  type WorldExpansionQuestion,
  type WorldTerritoryId,
} from "./vicdanExpansionPack";

export type AtlasRegionKey = "filistin" | "dogu_turkistan" | "dunya_hafizasi";
export type AnyTerritoryId = TerritoryId | WorldTerritoryId;
export type AnyAtlasQuestion = VicdanQuestion | WorldExpansionQuestion;

export type AtlasTerritoryNode = {
  id: AnyTerritoryId;
  region: AtlasRegionKey;
  name: string;
  subLabel: string;
  /** SVG harita koordinatı */
  x: number;
  y: number;
  /** Komşuluk grafiği (Keşif Sisi açılımı ve Harita Düellosu sınırları) */
  neighbors: AnyTerritoryId[];
  /** İlk girişte açık olan kapı şehirleri */
  isStarter?: boolean;
  /** Merkez Kale / Yüksek puanlı odak şehir */
  isCitadel?: boolean;
  /** İhya edildiğinde açılan Şehir Mührü dosyası */
  sealTitle: string;
  heritageFact: string;
  sourceName: string;
  sourceUrl: string;
};

export type TerritoryProgressMap = Record<
  string,
  {
    /** 0 = Gölgede, 1 = Kıvılcım, 2 = Aydınlandı, 3 = İhya Edildi (Mührü Açık) */
    stars: 0 | 1 | 2 | 3;
    illuminatedAt: string | null;
  }
>;

export const ATLAS_STORAGE_KEY = "sah:vicdan-atlas:v1";

export const ATLAS_REGIONS: Array<{
  id: AtlasRegionKey;
  label: string;
  subtitle: string;
  viewBox: string;
}> = [
  {
    id: "filistin",
    label: "Filistin (10)",
    subtitle: "Akdeniz kıyısından Kudüs ve Batı Şeria tepelerine 10 kadim şehir.",
    viewBox: "0 0 360 410",
  },
  {
    id: "dogu_turkistan",
    label: "Doğu Türkistan (8)",
    subtitle: "Tanrı Dağları ve Taklamakan çevresindeki 8 İpek Yolu vahası.",
    viewBox: "0 0 420 290",
  },
  {
    id: "dunya_hafizasi",
    label: "Bosna · Arakan · Sudan (7)",
    subtitle: "Balkanlar’dan Nil kıyısına ve Bengal Körfezi’ne 7 ortak hafıza durağı.",
    viewBox: "0 0 420 290",
  },
];

export const ATLAS_TERRITORIES: AtlasTerritoryNode[] = [
  // ═══ FİLİSTİN ATLASI (10 ŞEHİR) ═══
  {
    id: "ps-akka", region: "filistin", name: "Akka", subLabel: "Kuzey Kıyı Surları",
    x: 134, y: 52, neighbors: ["ps-hayfa", "ps-cenin"],
    sealTitle: "Akka Surları Mührü",
    heritageFact: "1799’da Cezzar Ahmed Paşa savunmasıyla tarihe geçen Osmanlı kıyı kalesi.",
    sourceName: "TDV İslam Ansiklopedisi · Akka", sourceUrl: "https://islamansiklopedisi.org.tr/akka",
  },
  {
    id: "ps-hayfa", region: "filistin", name: "Hayfa", subLabel: "Karmel Körfezi",
    x: 118, y: 106, neighbors: ["ps-akka", "ps-yafa", "ps-cenin"],
    sealTitle: "Hayfa’ya Dönüş Mührü",
    heritageFact: "Gassan Kanafani’nin ünlü romanıyla hafızalara kazınan kadim Akdeniz limanı.",
    sourceName: "Dijital Hafıza · Filistinli Mülteciler", sourceUrl: "https://www.dijitalhafiza.com/kavramlar-sozlugu/filistinli-multeciler",
  },
  {
    id: "ps-cenin", region: "filistin", name: "Cenin", subLabel: "Kuzey Ovası",
    x: 232, y: 114, neighbors: ["ps-akka", "ps-hayfa", "ps-nablus"],
    sealTitle: "Cenin Ovası Mührü",
    heritageFact: "Verimli zeytin ovaları ve 1953’te kurulan mülteci kampıyla sebatın simgesi.",
    sourceName: "UNRWA · Filistinli Mülteciler", sourceUrl: "https://www.unrwa.org/palestine-refugees",
  },
  {
    id: "ps-nablus", region: "filistin", name: "Nablus", subLabel: "Zeytinyağı & Sabun",
    x: 238, y: 174, neighbors: ["ps-cenin", "ps-yafa", "ps-ramallah"],
    sealTitle: "Nablus Sabunhanesi Mührü",
    heritageFact: "Gerizim ve Ebal dağları arasında yüzlerce yıllık el yapımı zeytinyağlı sabun şehri.",
    sourceName: "TDV İslam Ansiklopedisi · Nablus", sourceUrl: "https://islamansiklopedisi.org.tr/nablus",
  },
  {
    id: "ps-yafa", region: "filistin", name: "Yafa", subLabel: "Portakal Limanı",
    x: 104, y: 192, neighbors: ["ps-hayfa", "ps-nablus", "ps-ramallah", "ps-gazze"],
    sealTitle: "Yafa Portakalı Mührü",
    heritageFact: "1948 öncesinde Filistin’in en canlı kültür, basın ve portakal ihracat limanıydı.",
    sourceName: "Dijital Hafıza · Büyük Felaket", sourceUrl: "https://www.dijitalhafiza.com/video-belgeseller/buyuk-felaket",
  },
  {
    id: "ps-ramallah", region: "filistin", name: "Ramallah", subLabel: "Edebiyat & Şiir",
    x: 226, y: 228, neighbors: ["ps-nablus", "ps-yafa", "ps-kudus"],
    sealTitle: "Ramallah Kültür Mührü",
    heritageFact: "Filistin’in millî şairi Mahmud Derviş Müzesi’ne ve eğitim kurumlarına ev sahipliği yapar.",
    sourceName: "Dijital Hafıza · Hind Khoudary", sourceUrl: "https://www.dijitalhafiza.com/biyografiler/hind-khoudary",
  },
  {
    id: "ps-kudus", region: "filistin", name: "Kudüs", subLabel: "Merkez · Mescid-i Aksa",
    x: 224, y: 280, neighbors: ["ps-ramallah", "ps-beytullahim", "ps-gazze"],
    isStarter: true, isCitadel: true,
    sealTitle: "Kudüs & 144 Dönüm Haremi Mührü",
    heritageFact: "İlk kıblemiz Mescid-i Aksa’nın 144 dönümlük haremi ve Kanuni’nin surlarıyla kadim emanet.",
    sourceName: "TDV İslam Ansiklopedisi · Kudüs", sourceUrl: "https://islamansiklopedisi.org.tr/kudus",
  },
  {
    id: "ps-beytullahim", region: "filistin", name: "Beytüllahim", subLabel: "Tatriz & Zeytin Oyması",
    x: 238, y: 328, neighbors: ["ps-kudus", "ps-el-halil"],
    sealTitle: "Tatriz Nakış Mührü",
    heritageFact: "UNESCO mirası Tatriz nakışı ve geleneksel zeytin ağacı işçiliğinin yaşatıldığı şehir.",
    sourceName: "UNESCO · Filistin Tatriz Sanatı", sourceUrl: "https://ich.unesco.org/en/RL/the-art-of-embroidery-in-palestine-practices-skills-knowledge-and-rituals-01722",
  },
  {
    id: "ps-el-halil", region: "filistin", name: "El-Halil", subLabel: "Hz. İbrahim Camii",
    x: 204, y: 374, neighbors: ["ps-beytullahim", "ps-gazze"],
    sealTitle: "Halilürrahman Mührü",
    heritageFact: "Hz. İbrahim Camii, kadim Osmanlı çarşısı ve el yapımı cam sanatıyla kadim şehir.",
    sourceName: "TDV İslam Ansiklopedisi · Halilürrahman", sourceUrl: "https://islamansiklopedisi.org.tr/halilurrahman",
  },
  {
    id: "ps-gazze", region: "filistin", name: "Gazze", subLabel: "Akdeniz & İmam Şâfiî",
    x: 84, y: 318, neighbors: ["ps-yafa", "ps-kudus", "ps-el-halil"],
    sealTitle: "Gazze Sebat Mührü",
    heritageFact: "767’de İmam Şâfiî’nin doğduğu, binlerce yıllık tarihe sahip dirençli Akdeniz kıyı şehri.",
    sourceName: "TDV İslam Ansiklopedisi · Gazze", sourceUrl: "https://islamansiklopedisi.org.tr/gazze",
  },

  // ═══ DOĞU TÜRKİSTAN ATLASI (8 ŞEHİR) ═══
  {
    id: "dt-gulca", region: "dogu_turkistan", name: "Gulca", subLabel: "İli Vadisi",
    x: 90, y: 58, neighbors: ["dt-urumci", "dt-aksu"],
    sealTitle: "İli & Gulca Hafıza Mührü",
    heritageFact: "1944 İkinci Doğu Türkistan Cumhuriyeti’nin merkezi ve 5 Şubat 1997’nin hafıza noktası.",
    sourceName: "Dijital Hafıza · 1759 Mançu İstilası", sourceUrl: "https://doguturkistan.dijitalhafiza.com/zaman-tuneli/1759-mancularin-ilk-dogu-turkistan-istilasi",
  },
  {
    id: "dt-urumci", region: "dogu_turkistan", name: "Urumçi", subLabel: "Tanrı Dağları Kuzeyi",
    x: 236, y: 60, neighbors: ["dt-gulca", "dt-turfan", "dt-kuca"],
    sealTitle: "Urumçi Tanıklık Mührü",
    heritageFact: "Dünyada açık denizlere en uzak büyük şehir ve Doğu Türkistan’ın idari merkezi.",
    sourceName: "Dijital Hafıza · Toplama Kampları", sourceUrl: "https://doguturkistan.dijitalhafiza.com/kavramlar-sozlugu/toplama-kamplari",
  },
  {
    id: "dt-turfan", region: "dogu_turkistan", name: "Turfan", subLabel: "Yeraltı Kariz Kanalları",
    x: 348, y: 98, neighbors: ["dt-urumci", "dt-kuca"],
    sealTitle: "Turfan Kariz Mühendisliği Mührü",
    heritageFact: "Çöl sıcağında kar sularını yer altından bağlara taşıyan bin yıllık Kariz su tünelleri.",
    sourceName: "TDV İslam Ansiklopedisi · Turfan", sourceUrl: "https://islamansiklopedisi.org.tr/turfan",
  },
  {
    id: "dt-kuca", region: "dogu_turkistan", name: "Kuça", subLabel: "Kuzey İpek Yolu",
    x: 248, y: 138, neighbors: ["dt-urumci", "dt-turfan", "dt-aksu", "dt-hotan"],
    sealTitle: "Kuça Sanat & Musiki Mührü",
    heritageFact: "İpek Yolu’nun kuzey kolunda yüzyıllar boyu musiki ve kültür köprüsü kurmuş vaha kenti.",
    sourceName: "UNESCO · Uygur On İki Makam", sourceUrl: "https://ich.unesco.org/en/RL/uyghur-muqam-of-xinjiang-00109",
  },
  {
    id: "dt-aksu", region: "dogu_turkistan", name: "Aksu", subLabel: "Bereketli Vaha",
    x: 150, y: 134, neighbors: ["dt-gulca", "dt-kuca", "dt-kasgar"],
    sealTitle: "Aksu Vaha Mührü",
    heritageFact: "Tanrı Dağları’ndan doğan sularıyla Kaşgar ile Kuça arasında köprü olan Türk şehri.",
    sourceName: "Dijital Hafıza · 1759 Mançu İstilası", sourceUrl: "https://doguturkistan.dijitalhafiza.com/zaman-tuneli/1759-mancularin-ilk-dogu-turkistan-istilasi",
  },
  {
    id: "dt-kasgar", region: "dogu_turkistan", name: "Kaşgar", subLabel: "Merkez · İlim Başkenti",
    x: 68, y: 186, neighbors: ["dt-aksu", "dt-yarkent"],
    isStarter: true, isCitadel: true,
    sealTitle: "Kaşgar İydgah & Divân Mührü",
    heritageFact: "Kaşgarlı Mahmud, Yusuf Has Hâcib ve 1442 İydgah Camii ile Türk-İslam medeniyetinin incisi.",
    sourceName: "TDV İslam Ansiklopedisi · Kaşgar", sourceUrl: "https://islamansiklopedisi.org.tr/kasgar",
  },
  {
    id: "dt-yarkent", region: "dogu_turkistan", name: "Yarkent", subLabel: "On İki Makam Başkenti",
    x: 132, y: 240, neighbors: ["dt-kasgar", "dt-hotan"],
    sealTitle: "Yarkent On İki Makam Mührü",
    heritageFact: "1514 Saidiye Hanlığı’nın başkenti ve UNESCO mirası On İki Makam musikisinin derlendiği şehir.",
    sourceName: "TDV İslam Ansiklopedisi · Yarkend", sourceUrl: "https://islamansiklopedisi.org.tr/yarkend",
  },
  {
    id: "dt-hotan", region: "dogu_turkistan", name: "Hotan", subLabel: "Yeşim & Etles İpeği",
    x: 256, y: 242, neighbors: ["dt-yarkent", "dt-kuca"],
    sealTitle: "Hotan Yeşim & İpek Mührü",
    heritageFact: "Taklamakan güneyinde doğal boyalı etles ipeği ve beyaz yeşim taşıyla ünlü İpek Yolu vahası.",
    sourceName: "TDV İslam Ansiklopedisi · Hoten", sourceUrl: "https://islamansiklopedisi.org.tr/hoten",
  },

  // ═══ DÜNYA HAFIZASI GENİŞLEME ATLASI: BOSNA · ARAKAN · SUDAN (7 ŞEHİR) ═══
  {
    id: "wd-saraybosna", region: "dunya_hafizasi", name: "Saraybosna", subLabel: "Bosna · Merkez",
    x: 84, y: 84, neighbors: ["wd-mostar", "wd-srebrenitsa", "wd-hartum"],
    isStarter: true, isCitadel: true,
    sealTitle: "Saraybosna Gazi Hüsrev Mührü",
    heritageFact: "1537 Gazi Hüsrev Bey Kütüphanesi ve 1992–1995 direnişiyle Balkanlar’ın vicdan başkenti.",
    sourceName: "TDV İslam Ansiklopedisi · Saraybosna", sourceUrl: "https://islamansiklopedisi.org.tr/saraybosna",
  },
  {
    id: "wd-mostar", region: "dunya_hafizasi", name: "Mostar", subLabel: "Bosna · Neretva",
    x: 68, y: 186, neighbors: ["wd-saraybosna", "wd-srebrenitsa"],
    sealTitle: "Eski Mostar Köprüsü Mührü",
    heritageFact: "1566’da Mimar Hayreddin’in inşa ettiği, 2004’te aslına uygun yeniden doğan UNESCO mirası.",
    sourceName: "UNESCO · Eski Mostar Köprüsü", sourceUrl: "https://whc.unesco.org/en/list/946/",
  },
  {
    id: "wd-srebrenitsa", region: "dunya_hafizasi", name: "Srebrenitsa", subLabel: "Bosna · Adalet Hafızası",
    x: 168, y: 122, neighbors: ["wd-saraybosna", "wd-mostar", "wd-sittwe"],
    sealTitle: "Srebrenitsa Çiçeği Mührü",
    heritageFact: "Temmuz 1995’in unutulmaması için uluslararası mahkeme kararlarıyla tescillenen insanlık hafızası.",
    sourceName: "BM ICTY · Srebrenitsa Arşivi", sourceUrl: "https://www.icty.org/en/outreach/documentaries/srebrenica-genocide-no-room-for-denial",
  },
  {
    id: "wd-hartum", region: "dunya_hafizasi", name: "Hartum", subLabel: "Sudan · İki Nil Kavşağı",
    x: 186, y: 222, neighbors: ["wd-saraybosna", "wd-elfasir", "wd-sittwe"],
    sealTitle: "Hartum Sivil Dayanışma Mührü",
    heritageFact: "Beyaz ve Mavi Nil’in birleştiği, gönüllü Acil Müdahale Odalarıyla dayanışmayı yaşatan başkent.",
    sourceName: "BM OCHA · Sudan Raporları", sourceUrl: "https://www.unocha.org/sudan",
  },
  {
    id: "wd-elfasir", region: "dunya_hafizasi", name: "El-Faşir", subLabel: "Sudan · Darfur",
    x: 112, y: 254, neighbors: ["wd-hartum"],
    sealTitle: "Darfur Barış Mührü",
    heritageFact: "Kuzey Darfur’un tarihi merkezi; sivil yaşam ve insani yardım erişimi için ortak sorumluluk noktası.",
    sourceName: "UNHCR · Sudan İnsani Krizi", sourceUrl: "https://www.unhcr.org/emergencies/sudan-emergency",
  },
  {
    id: "wd-sittwe", region: "dunya_hafizasi", name: "Sittwe", subLabel: "Arakan · Bengal Kıyısı",
    x: 322, y: 140, neighbors: ["wd-srebrenitsa", "wd-hartum", "wd-maungdaw"],
    sealTitle: "Arakan Hukuk & Kimlik Mührü",
    heritageFact: "Rohingya halkının vatandaşlık ve insan hakları mücadelesinin Uluslararası Adalet Divanı’na taşınan odağı.",
    sourceName: "ICJ · Gambiya v. Myanmar Davası", sourceUrl: "https://www.icj-cij.org/case/178",
  },
  {
    id: "wd-maungdaw", region: "dunya_hafizasi", name: "Maungdaw", subLabel: "Arakan · Sınır Hafızası",
    x: 348, y: 224, neighbors: ["wd-sittwe"],
    sealTitle: "Rohingya Umut Mührü",
    heritageFact: "2017 sonrası yerinden edilen yüz binlerce Rohingya ailesinin güvenli ve onurlu dönüş umudu.",
    sourceName: "UNHCR · Rohingya Acil Durumu", sourceUrl: "https://www.unhcr.org/emergencies/rohingya-emergency",
  },
];

export const ALL_COMBINED_QUESTIONS: AnyAtlasQuestion[] = [
  ...VICDAN_QUESTION_BANK,
  ...WORLD_EXPANSION_QUESTIONS,
];

export function loadAtlasProgress(): TerritoryProgressMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ATLAS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as TerritoryProgressMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveAtlasProgress(next: TerritoryProgressMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ATLAS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

/**
 * Bir şehrin "Keşif Sisi" (Fog of War) durumunu hesaplar:
 * - Başlangıç şehri (`isStarter`) her zaman açıktır.
 * - Zaten yıldız almış (`stars >= 1`) şehir açıktır.
 * - En az 1 komşusu aydınlatılmış (`stars >= 1`) şehir sisten çıkar ve keşfedilebilir olur!
 */
export function isTerritoryUnlocked(
  territoryId: AnyTerritoryId,
  progress: TerritoryProgressMap,
): boolean {
  const node = ATLAS_TERRITORIES.find((t) => t.id === territoryId);
  if (!node) return false;
  if (node.isStarter) return true;
  if ((progress[territoryId]?.stars ?? 0) >= 1) return true;
  return node.neighbors.some((nId) => (progress[nId]?.stars ?? 0) >= 1);
}

export function getAtlasSummary(progress: TerritoryProgressMap, region?: AtlasRegionKey) {
  const nodes = region
    ? ATLAS_TERRITORIES.filter((t) => t.region === region)
    : ATLAS_TERRITORIES;
  let illuminated = 0;
  let totalStars = 0;
  for (const n of nodes) {
    const stars = progress[n.id]?.stars ?? 0;
    if (stars >= 1) illuminated++;
    totalStars += stars;
  }
  return {
    total: nodes.length,
    illuminated,
    totalStars,
    maxStars: nodes.length * 3,
    pct: nodes.length ? Math.round((illuminated / nodes.length) * 100) : 0,
  };
}

/**
 * Seçilen şehir için 3 adımlık İhya Turu (MCQ + Kaynak/Kronoloji + Tahmin/MCQ) oluşturur.
 * Önce doğrudan o şehre ait soruları çeker, eksik kalanı aynı bölgeden tamamlar.
 */
export function buildTerritoryMissionDeck(
  territoryId: AnyTerritoryId,
  seenIds: string[] = [],
): AnyAtlasQuestion[] {
  const node = ATLAS_TERRITORIES.find((t) => t.id === territoryId);
  if (!node) return [];

  const seenSet = new Set(seenIds);
  const direct = ALL_COMBINED_QUESTIONS.filter((q) => q.territoryId === territoryId);
  const sameRegion = ALL_COMBINED_QUESTIONS.filter((q) => {
    const qNode = ATLAS_TERRITORIES.find((t) => t.id === q.territoryId);
    return qNode?.region === node.region && q.territoryId !== territoryId;
  });

  const prioritizeFresh = (list: AnyAtlasQuestion[]) => {
    const fresh = list.filter((q) => !seenSet.has(q.id));
    const old = list.filter((q) => seenSet.has(q.id));
    return [...fresh, ...old];
  };

  const ordered = [...prioritizeFresh(direct), ...prioritizeFresh(sameRegion)];
  const picked: AnyAtlasQuestion[] = [];
  const used = new Set<string>();

  const takeKind = (kinds: Array<AnyAtlasQuestion["kind"]>) => {
    const hit = ordered.find((q) => kinds.includes(q.kind) && !used.has(q.id));
    if (hit) {
      picked.push(hit);
      used.add(hit.id);
    }
  };

  // Adım 1: Temel / Orta MCQ, Adım 2: Kaynak Dedektifi veya Kronoloji, Adım 3: Yaklaşık Tahmin (veya MCQ)
  takeKind(["mcq"]);
  takeKind(["fact_check", "chronology", "mcq"]);
  takeKind(["estimate", "chronology", "mcq"]);

  for (const q of ordered) {
    if (picked.length >= 3) break;
    if (!used.has(q.id)) {
      picked.push(q);
      used.add(q.id);
    }
  }
  return picked.slice(0, 3);
}
