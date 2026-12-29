import type {
  ChronologyQuestion,
  EstimateQuestion,
  FactCheckQuestion,
  McqQuestion,
} from "./vicdanQuestionBank";

export type WorldExpansionGeography = "bosna" | "arakan" | "sudan";

export type WorldTerritoryId =
  | "wd-saraybosna"
  | "wd-mostar"
  | "wd-srebrenitsa"
  | "wd-hartum"
  | "wd-elfasir"
  | "wd-sittwe"
  | "wd-maungdaw";

type ExpansionBase = {
  id: string;
  geography: WorldExpansionGeography;
  territoryId: WorldTerritoryId;
  topic: "tarih" | "kultur" | "cografya" | "hukuk" | "insan";
  difficulty: 1 | 2 | 3;
  prompt: string;
  explanation: string;
  sourceName: string;
  sourceUrl: string;
};

export type WorldExpansionQuestion =
  | (ExpansionBase & Pick<McqQuestion, "kind" | "options" | "correctIndex">)
  | (ExpansionBase & Pick<EstimateQuestion, "kind" | "correctValue" | "unit" | "minRange" | "maxRange" | "toleranceAbs">)
  | (ExpansionBase & Pick<ChronologyQuestion, "kind" | "items">)
  | (ExpansionBase & Pick<FactCheckQuestion, "kind" | "statement" | "verdict">);

export const WORLD_EXPANSION_LABELS: Record<WorldTerritoryId, string> = {
  "wd-saraybosna": "Saraybosna",
  "wd-mostar": "Mostar",
  "wd-srebrenitsa": "Srebrenitsa",
  "wd-hartum": "Hartum",
  "wd-elfasir": "El-Faşir",
  "wd-sittwe": "Sittwe",
  "wd-maungdaw": "Maungdaw",
};

export const WORLD_GEOGRAPHY_META: Record<
  WorldExpansionGeography,
  { name: string; subtitle: string }
> = {
  bosna: { name: "Bosna", subtitle: "Hafıza, adalet ve Balkan mirası" },
  arakan: { name: "Arakan", subtitle: "Rohingya kimliği ve insan hakları" },
  sudan: { name: "Sudan", subtitle: "Nil kıyısında sivil dayanışma ve barış" },
};

const WSRC = {
  unIcty: { name: "BM ICTY · Srebrenitsa Arşivi", url: "https://www.icty.org/en/outreach/documentaries/srebrenica-genocide-no-room-for-denial" },
  unescoMostar: { name: "UNESCO · Eski Mostar Köprüsü", url: "https://whc.unesco.org/en/list/946/" },
  tdvSaraybosna: { name: "TDV İslam Ansiklopedisi · Saraybosna", url: "https://islamansiklopedisi.org.tr/saraybosna" },
  unhcrRohingya: { name: "UNHCR · Rohingya Acil Durumu", url: "https://www.unhcr.org/emergencies/rohingya-emergency" },
  icjMyanmar: { name: "ICJ · Gambiya v. Myanmar Davası", url: "https://www.icj-cij.org/case/178" },
  unhcrSudan: { name: "UNHCR · Sudan İnsani Krizi", url: "https://www.unhcr.org/emergencies/sudan-emergency" },
  ochaSudan: { name: "BM OCHA · Sudan Raporları", url: "https://www.unocha.org/sudan" },
} as const;

/**
 * Faz D — Yeni Coğrafyalar Genişleme Paketi:
 * Bosna (9 soru), Arakan (8 soru), Sudan (7 soru) = 24 kaynaklı çok formatlı soru.
 * Ana 126 soruyla birlikte toplam 150 kaynaklı soruya ulaşır.
 */
export const WORLD_EXPANSION_QUESTIONS: WorldExpansionQuestion[] = [
  // ═══ BOSNA (9) ═══
  {
    id: "q-wd-bos-01", geography: "bosna", territoryId: "wd-saraybosna", topic: "tarih", difficulty: 1, kind: "mcq",
    prompt: "1992–1995 yılları arasında modern Avrupa tarihinin en uzun başkent kuşatmasına maruz kalan şehir hangisidir?",
    options: ["Belgrad", "Saraybosna", "Üsküp", "Zagreb"],
    correctIndex: 1,
    explanation: "Saraybosna 1992’den 1996 başına kadar 1.425 gün boyunca kesintisiz kuşatma altında kalmıştır.",
    sourceName: WSRC.tdvSaraybosna.name, sourceUrl: WSRC.tdvSaraybosna.url,
  },
  {
    id: "q-wd-bos-02", geography: "bosna", territoryId: "wd-saraybosna", topic: "insan", difficulty: 1, kind: "mcq",
    prompt: "Bağımsız Bosna-Hersek’in ilk cumhurbaşkanı ve 'Bilge Kral' olarak anılan düşünür-devlet adamı kimdir?",
    options: ["Alija İzzetbegoviç", "Mehmed Spaho", "Gazi Hüsrev Bey", "Hüseyin Kapetan"],
    correctIndex: 0,
    explanation: "Alija İzzetbegoviç, savaş yıllarında dahi ahlaki ilkeleri ve sivil hukuku savunan liderliğiyle hafızalara kazınmıştır.",
    sourceName: WSRC.tdvSaraybosna.name, sourceUrl: WSRC.tdvSaraybosna.url,
  },
  {
    id: "q-wd-bos-03", geography: "bosna", territoryId: "wd-mostar", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "1566’da Mimar Hayreddin tarafından Neretva Nehri üzerine inşa edilen ve 1993’te yıkıldıktan sonra aslına uygun yeniden yapılan UNESCO mirası hangisidir?",
    options: ["Drina Köprüsü", "Mostar Köprüsü", "Taşköprü", "Konjic Köprüsü"],
    correctIndex: 1,
    explanation: "Eski Mostar Köprüsü 2004’te aslına uygun yeniden açılmış ve 2005’te UNESCO Dünya Mirası listesine girmiştir.",
    sourceName: WSRC.unescoMostar.name, sourceUrl: WSRC.unescoMostar.url,
  },
  {
    id: "q-wd-bos-04", geography: "bosna", territoryId: "wd-srebrenitsa", topic: "hukuk", difficulty: 1, kind: "mcq",
    prompt: "Temmuz 1995’te Birleşmiş Milletler tarafından 'güvenli bölge' ilan edilmesine rağmen soykırımın yaşandığı Bosna kasabası hangisidir?",
    options: ["Tuzla", "Srebrenitsa", "Travnik", "Bihać"],
    correctIndex: 1,
    explanation: "Srebrenitsa Soykırımı, hem ICTY hem Uluslararası Adalet Divanı (ICJ) kararlarıyla hukuken soykırım olarak tescillenmiştir.",
    sourceName: WSRC.unIcty.name, sourceUrl: WSRC.unIcty.url,
  },
  {
    id: "q-wd-bos-05", geography: "bosna", territoryId: "wd-saraybosna", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "16. yüzyılda Saraybosna’nın kalbinde cami, medrese, kütüphane ve imaretten oluşan büyük külliyeyi vakfeden Osmanlı sancak beyi kimdir?",
    options: ["Gazi Hüsrev Bey", "Sokollu Mehmed Paşa", "Ferhad Paşa", "İsa Bey"],
    correctIndex: 0,
    explanation: "Gazi Hüsrev Bey Külliyesi ve 1537’de kurulan kütüphanesi, Balkanlar’da kesintisiz yaşayan en kadim ilim miraslarındandır.",
    sourceName: WSRC.tdvSaraybosna.name, sourceUrl: WSRC.tdvSaraybosna.url,
  },
  {
    id: "q-wd-bos-06", geography: "bosna", territoryId: "wd-srebrenitsa", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "Srebrenitsa Soykırımı hangi yılın Temmuz ayında gerçekleşmiştir?",
    correctValue: 1995, unit: "yılı", minRange: 1980, maxRange: 2010, toleranceAbs: 2,
    explanation: "11 Temmuz 1995’te başlayan Srebrenitsa Soykırımı, II. Dünya Savaşı sonrası Avrupa’da hukuken tescillenmiş soykırımdır.",
    sourceName: WSRC.unIcty.name, sourceUrl: WSRC.unIcty.url,
  },
  {
    id: "q-wd-bos-07", geography: "bosna", territoryId: "wd-mostar", topic: "kultur", difficulty: 2, kind: "estimate",
    prompt: "Mimar Hayreddin’in inşa ettiği tarihi Mostar Köprüsü ilk kez hangi yılda tamamlanmıştır?",
    correctValue: 1566, unit: "yılı", minRange: 1450, maxRange: 1700, toleranceAbs: 20,
    explanation: "Mostar Köprüsü Kanuni Sultan Süleyman döneminin sonunda, 1566 yılında tamamlanmıştır.",
    sourceName: WSRC.unescoMostar.name, sourceUrl: WSRC.unescoMostar.url,
  },
  {
    id: "q-wd-bos-08", geography: "bosna", territoryId: "wd-srebrenitsa", topic: "hukuk", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi uluslararası mahkeme kararlarına göre değerlendir:",
    statement: "Srebrenitsa’da Temmuz 1995’te yaşananlar hem ICTY hem Uluslararası Adalet Divanı tarafından hukuken soykırım olarak tanımlanmıştır.",
    verdict: "true",
    explanation: "DOĞRU: Hem Eski Yugoslavya Uluslararası Ceza Mahkemesi (ICTY) hem de ICJ, Srebrenitsa’da soykırım işlendiğine hükmetmiştir.",
    sourceName: WSRC.unIcty.name, sourceUrl: WSRC.unIcty.url,
  },
  {
    id: "q-wd-bos-09", geography: "bosna", territoryId: "wd-saraybosna", topic: "tarih", difficulty: 2, kind: "chronology",
    prompt: "Bosna tarihindeki bu üç önemli olayı eskiden yeniye sırala:",
    items: [
      { id: "b1", label: "Mostar Köprüsü’nün inşası", year: 1566 },
      { id: "b2", label: "Saraybosna kuşatmasının başlaması", year: 1992 },
      { id: "b3", label: "Mostar Köprüsü’nün aslına uygun yeniden açılışı", year: 2004 },
    ],
    explanation: "1566 Mostar’ın inşası → 1992 Saraybosna kuşatması → 2004 Mostar’ın yeniden açılışı.",
    sourceName: WSRC.unescoMostar.name, sourceUrl: WSRC.unescoMostar.url,
  },

  // ═══ ARAKAN (8) ═══
  {
    id: "q-wd-ark-01", geography: "arakan", territoryId: "wd-sittwe", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Arakan (Rakhine) eyaleti hangi ülkenin batı kıyısında, Bengal Körfezi kenarında yer alır?",
    options: ["Tayland", "Myanmar", "Endonezya", "Sri Lanka"],
    correctIndex: 1,
    explanation: "Arakan (Rakhine), Myanmar’ın batısında, Bangladeş sınırına komşu kıyı bölgesidir.",
    sourceName: WSRC.unhcrRohingya.name, sourceUrl: WSRC.unhcrRohingya.url,
  },
  {
    id: "q-wd-ark-02", geography: "arakan", territoryId: "wd-maungdaw", topic: "hukuk", difficulty: 1, kind: "mcq",
    prompt: "Rohingya Müslümanlarını vatandaşlıktan dışlayarak 'vatansız' (stateless) statüsüne iten Myanmar Vatandaşlık Yasası hangi yıl çıkarılmıştır?",
    options: ["1948", "1982", "2001", "2015"],
    correctIndex: 1,
    explanation: "1982 Vatandaşlık Yasası, Rohingyaları tanınan etnik gruplar dışında bırakarak dünyanın en büyük vatansız topluluklarından birini ortaya çıkardı.",
    sourceName: WSRC.unhcrRohingya.name, sourceUrl: WSRC.unhcrRohingya.url,
  },
  {
    id: "q-wd-ark-03", geography: "arakan", territoryId: "wd-maungdaw", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Ağustos 2017’deki şiddet dalgasından kaçan yüz binlerce Rohingya sivilinin sığındığı Cox’s Bazar kampları hangi ülkededir?",
    options: ["Hindistan", "Bangladeş", "Malezya", "Pakistan"],
    correctIndex: 1,
    explanation: "Bangladeş’teki Cox’s Bazar yerleşimleri, UNHCR verilerine göre dünyanın en büyük mülteci kamp alanlarından biridir.",
    sourceName: WSRC.unhcrRohingya.name, sourceUrl: WSRC.unhcrRohingya.url,
  },
  {
    id: "q-wd-ark-04", geography: "arakan", territoryId: "wd-sittwe", topic: "hukuk", difficulty: 2, kind: "mcq",
    prompt: "2019 yılında Uluslararası Adalet Divanı’nda (ICJ) Rohingyaların korunması için Myanmar aleyhine Soykırım Sözleşmesi davasını açan ülke hangisidir?",
    options: ["Gambiya", "Norveç", "Brezilya", "Japonya"],
    correctIndex: 0,
    explanation: "Gambiya, İslam İşbirliği Teşkilatı desteğiyle 2019’da ICJ’de dava açmış ve mahkeme 2020’de geçici koruma tedbirleri açıklamıştır.",
    sourceName: WSRC.icjMyanmar.name, sourceUrl: WSRC.icjMyanmar.url,
  },
  {
    id: "q-wd-ark-05", geography: "arakan", territoryId: "wd-maungdaw", topic: "tarih", difficulty: 1, kind: "estimate",
    prompt: "Yüz binlerce Rohingya’nın Bangladeş’e göç etmek zorunda kaldığı büyük Arakan krizi hangi yılın Ağustos ayında yaşandı?",
    correctValue: 2017, unit: "yılı", minRange: 2005, maxRange: 2025, toleranceAbs: 2,
    explanation: "Ağustos 2017’de başlayan askeri operasyonlar sonucu 700 binden fazla Rohingya kısa sürede sınır dışına sürüldü.",
    sourceName: WSRC.unhcrRohingya.name, sourceUrl: WSRC.unhcrRohingya.url,
  },
  {
    id: "q-wd-ark-06", geography: "arakan", territoryId: "wd-sittwe", topic: "hukuk", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi BM / UNHCR verilerine göre değerlendir:",
    statement: "Rohingya topluluğu, 1982 yasası nedeniyle uzun yıllardır dünyanın en kalabalık vatansız (stateless) nüfuslarından biri konumundadır.",
    verdict: "true",
    explanation: "DOĞRU: UNHCR, Rohingya halkını temel vatandaşlık haklarından yoksun bırakılmış en büyük vatansız topluluklardan biri olarak tanımlar.",
    sourceName: WSRC.unhcrRohingya.name, sourceUrl: WSRC.unhcrRohingya.url,
  },
  {
    id: "q-wd-ark-07", geography: "arakan", territoryId: "wd-maungdaw", topic: "hukuk", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi uluslararası hukuk kayıtlarına göre değerlendir:",
    statement: "Bangladeş’teki kamplarda yaşayan tüm Rohingya mültecileri güvenli ve gönüllü biçimde Arakan’daki köylerine tamamen geri dönmüştür.",
    verdict: "false",
    explanation: "YANLIŞ: UNHCR raporlarına göre güvenli dönüş koşulları hâlâ oluşmamış, yaklaşık bir milyon mülteci kamplarda yaşamayı sürdürmektedir.",
    sourceName: WSRC.unhcrRohingya.name, sourceUrl: WSRC.unhcrRohingya.url,
  },
  {
    id: "q-wd-ark-08", geography: "arakan", territoryId: "wd-sittwe", topic: "tarih", difficulty: 2, kind: "chronology",
    prompt: "Arakan’daki hak mücadelesine dair bu üç tarihi eşiği eskiden yeniye sırala:",
    items: [
      { id: "a1", label: "Myanmar Vatandaşlık Yasası", year: 1982 },
      { id: "a2", label: "Ağustos göç dalgası (Cox’s Bazar)", year: 2017 },
      { id: "a3", label: "ICJ’nin Myanmar’a geçici koruma kararı", year: 2020 },
    ],
    explanation: "1982 Vatandaşlık Yasası → 2017 büyük göç → 2020 ICJ geçici tedbir kararı.",
    sourceName: WSRC.icjMyanmar.name, sourceUrl: WSRC.icjMyanmar.url,
  },

  // ═══ SUDAN (7) ═══
  {
    id: "q-wd-sud-01", geography: "sudan", territoryId: "wd-hartum", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Sudan’ın başkenti Hartum, hangi iki büyük nehrin birleştiği noktada kurulmuştur?",
    options: ["Dicle ve Fırat", "Beyaz Nil ve Mavi Nil", "Nijer ve Kongo", "Zambezi ve Limpopo"],
    correctIndex: 1,
    explanation: "Hartum, Beyaz Nil ile Mavi Nil’in birleşerek büyük Nil Nehri’ni oluşturduğu tarihî kavşakta yer alır.",
    sourceName: WSRC.ochaSudan.name, sourceUrl: WSRC.ochaSudan.url,
  },
  {
    id: "q-wd-sud-02", geography: "sudan", territoryId: "wd-elfasir", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Sudan’ın batısında yer alan ve yıllardır ağır yerinden edilme ile insani krizin odağındaki tarihî bölge hangisidir?",
    options: ["Darfur (El-Faşir)", "Nubya Çölü", "Kızıldeniz Eyaleti", "Cezire Ovası"],
    correctIndex: 0,
    explanation: "Kuzey Darfur’un merkezi El-Faşir, sivil koruma ve insani yardım erişimi açısından Sudan krizinin en kritik noktalarındandır.",
    sourceName: WSRC.ochaSudan.name, sourceUrl: WSRC.ochaSudan.url,
  },
  {
    id: "q-wd-sud-03", geography: "sudan", territoryId: "wd-hartum", topic: "insan", difficulty: 1, kind: "mcq",
    prompt: "Nisan 2023’te başlayan iç çatışma sürecinde Sudan’da mahalle bazlı gıda, ilaç ve tahliye dayanışmasını yürüten yerel sivil gönüllü ağlarına ne ad verilir?",
    options: ["Acil Müdahale Odaları (Emergency Response Rooms)", "Kraliyet Muhafızları", "Bölgesel Ticaret Odaları", "Sınır Komiteleri"],
    correctIndex: 0,
    explanation: "Sudanlı gençlerin ve mahalle sakinlerinin kurduğu Acil Müdahale Odaları (ERR), BM raporlarında sivil dayanışmanın belkemiği olarak anılır.",
    sourceName: WSRC.ochaSudan.name, sourceUrl: WSRC.ochaSudan.url,
  },
  {
    id: "q-wd-sud-04", geography: "sudan", territoryId: "wd-hartum", topic: "tarih", difficulty: 1, kind: "estimate",
    prompt: "Hartum merkezli güncel büyük Sudan iç çatışması ve kitlesel yerinden edilme krizi hangi yılın Nisan ayında başladı?",
    correctValue: 2023, unit: "yılı", minRange: 2010, maxRange: 2026, toleranceAbs: 1,
    explanation: "15 Nisan 2023’te Hartum’da başlayan çatışmalar milyonlarca sivili ülke içinde ve komşu ülkelerde yerinden etmiştir.",
    sourceName: WSRC.unhcrSudan.name, sourceUrl: WSRC.unhcrSudan.url,
  },
  {
    id: "q-wd-sud-05", geography: "sudan", territoryId: "wd-elfasir", topic: "hukuk", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi BM / UNHCR insani yardım raporlarına göre değerlendir:",
    statement: "Sudan, 2023 sonrası yaşanan kitlesel göç nedeniyle dünyanın en büyük ülke içi yerinden edilme krizlerinden birini yaşamaktadır.",
    verdict: "true",
    explanation: "DOĞRU: UNHCR ve BM OCHA verileri, Sudan’daki yerinden edilme krizini dünyanın en geniş çaplı acil insani krizi olarak sınıflandırır.",
    sourceName: WSRC.unhcrSudan.name, sourceUrl: WSRC.unhcrSudan.url,
  },
  {
    id: "q-wd-sud-06", geography: "sudan", territoryId: "wd-elfasir", topic: "hukuk", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi BM OCHA saha raporlarına göre değerlendir:",
    statement: "Sudan’da çatışma altındaki tüm bölgelere insani yardım konvoyları hiçbir engel olmadan her gün ulaşabilmektedir.",
    verdict: "false",
    explanation: "YANLIŞ: BM OCHA, özellikle Darfur ve kuşatma altındaki kentlerde yardım erişiminin ağır biçimde kısıtlandığını raporlamaktadır.",
    sourceName: WSRC.ochaSudan.name, sourceUrl: WSRC.ochaSudan.url,
  },
  {
    id: "q-wd-sud-07", geography: "sudan", territoryId: "wd-hartum", topic: "tarih", difficulty: 2, kind: "chronology",
    prompt: "Sudan’ın modern tarihindeki bu üç önemli yılı eskiden yeniye sırala:",
    items: [
      { id: "s1", label: "Sudan’ın bağımsızlığını kazanması", year: 1956 },
      { id: "s2", label: "Darfur insani krizinin uluslararası gündeme çıkması", year: 2003 },
      { id: "s3", label: "Hartum merkezli güncel çatışmanın başlaması", year: 2023 },
    ],
    explanation: "1956 Bağımsızlık → 2003 Darfur krizi → 2023 Hartum çatışması.",
    sourceName: WSRC.unhcrSudan.name, sourceUrl: WSRC.unhcrSudan.url,
  },
];
