export type HangmanRegion = "filistin" | "dogu_turkistan" | "ortak";
export type HangmanRegionFilter = "all" | "filistin" | "dogu_turkistan";
export type HangmanCategory = "Şehirler" | "Tarih & Kavram" | "Kültür & Sembol" | "Bilinçli Duruş";
export type HangmanDifficulty = "kolay" | "orta" | "zor";

export type HangmanEntry = {
  id: string;
  word: string;
  region: HangmanRegion;
  category: HangmanCategory;
  difficulty: HangmanDifficulty;
  hint: string;
  extraHint: string;
  fact: string;
  cardId: string;
};

export const HANGMAN_BANK: HangmanEntry[] = [
  // ═══ ŞEHİRLER — FİLİSTİN ═══
  {
    id: "w-kudus",
    word: "KUDÜS",
    region: "filistin",
    category: "Şehirler",
    difficulty: "kolay",
    hint: "Mescid-i Aksa’ya ev sahipliği yapan kadim şehir.",
    extraHint: "İlk kıblemizin bulunduğu, üç semavi din için de tarihi öneme sahip şehir.",
    fact: "Kudüs’ün kalbindeki Mescid-i Aksa haremi 144 dönümlük sur içi alanın tamamını kapsar.",
    cardId: "p-refugees",
  },
  {
    id: "w-gazze",
    word: "GAZZE",
    region: "filistin",
    category: "Şehirler",
    difficulty: "kolay",
    hint: "Akdeniz kıyısında uzun yıllardır abluka altında yaşayan Filistin şehri.",
    extraHint: "Filistin’in güneybatısındaki kıyı şeridi.",
    fact: "Gazze, Akdeniz’in en kadim liman ve ticaret yerleşimlerinden biri olarak binlerce yıllık tarihe sahiptir.",
    cardId: "p-gaza",
  },
  {
    id: "w-hayfa",
    word: "HAYFA",
    region: "filistin",
    category: "Şehirler",
    difficulty: "orta",
    hint: "Gassan Kanafani’nin ünlü romanına adını veren Akdeniz liman şehri.",
    extraHint: "“...’ya Dönüş” romanıyla hafızalara kazınmıştır.",
    fact: "1948 Nekbesi sırasında Hayfa’daki Filistinli ailelerin büyük çoğunluğu evlerini terk etmek zorunda kaldı.",
    cardId: "p-refugees",
  },
  {
    id: "w-nablus",
    word: "NABLUS",
    region: "filistin",
    category: "Şehirler",
    difficulty: "orta",
    hint: "Batı Şeria’da zeytinyağlı sabunu ve künefesiyle tanınan tarihi şehir.",
    extraHint: "Gerizim ve Ebal dağları arasında yer alır.",
    fact: "Nablus, geleneksel el yapımı zeytinyağlı sabun atölyeleriyle yüzlerce yıldır Filistin kültürünü yaşatır.",
    cardId: "p-occupation",
  },
  {
    id: "w-yafa",
    word: "YAFA",
    region: "filistin",
    category: "Şehirler",
    difficulty: "kolay",
    hint: "Portakallarıyla dünyaca ün kazanmış tarihi Filistin liman kenti.",
    extraHint: "1948 öncesinde Filistin’in en canlı kültür ve basın merkezlerinden biriydi.",
    fact: "Yafa portakalı, 19. yüzyıldan itibaren Filistinli çiftçilerin emeğiyle dünyanın dört bir yanına ulaşmıştır.",
    cardId: "p-nakba",
  },
  {
    id: "w-halil",
    word: "HALİL",
    region: "filistin",
    category: "Şehirler",
    difficulty: "orta",
    hint: "Hz. İbrahim Camii’nin bulunduğu Batı Şeria’nın kadim şehri (El-...).",
    extraHint: "Geleneksel cam ve seramik sanatıyla da meşhurdur.",
    fact: "El-Halil, tarihi çarşısı ve Hz. İbrahim Camii ile Filistin’in en eski yerleşim merkezlerindendir.",
    cardId: "p-occupation",
  },
  {
    id: "w-cenin",
    word: "CENİN",
    region: "filistin",
    category: "Şehirler",
    difficulty: "orta",
    hint: "Batı Şeria’nın kuzeyinde verimli ovaları ve mülteci kampıyla bilinen şehir.",
    extraHint: "5 harfli, “C” harfiyle başlar.",
    fact: "Cenin mülteci kampı, 1948’de yerinden edilen Filistinli ailelerin yerleşmesiyle 1953’te kurulmuştur.",
    cardId: "p-occupation",
  },
  {
    id: "w-akka",
    word: "AKKA",
    region: "filistin",
    category: "Şehirler",
    difficulty: "orta",
    hint: "Osmanlı dönemindeki surları ve Cezzar Ahmed Paşa Camii ile ünlü kıyı şehri.",
    extraHint: "Napolyon’un kuşatmasına karşı direnişiyle tarihe geçmiştir.",
    fact: "Akka surları ve tarihi limanı, Doğu Akdeniz’in en iyi korunmuş Osmanlı mirası örneklerindendir.",
    cardId: "p-nakba",
  },
  {
    id: "w-ramallah",
    word: "RAMALLAH",
    region: "filistin",
    category: "Şehirler",
    difficulty: "zor",
    hint: "Kudüs’ün kuzeyinde yer alan, Batı Şeria’nın idari merkezi konumundaki şehir.",
    extraHint: "Mahmud Derviş Müzesi bu şehirde bulunur.",
    fact: "Ramallah, Filistin’in çağdaş kültür, edebiyat ve eğitim kurumlarının önemli merkezlerinden biridir.",
    cardId: "p-sumud",
  },

  // ═══ ŞEHİRLER — DOĞU TÜRKİSTAN ═══
  {
    id: "w-kasgar",
    word: "KAŞGAR",
    region: "dogu_turkistan",
    category: "Şehirler",
    difficulty: "kolay",
    hint: "Doğu Türkistan’ın tarihi İpek Yolu üzerindeki kadim ilim ve ticaret şehri.",
    extraHint: "Kaşgarlı Mahmud bu şehrin adını taşır.",
    fact: "Kaşgar, Karahanlılar döneminde Türk-İslam medeniyetinin en parlak kültür başkentlerinden biri olmuştur.",
    cardId: "e-history",
  },
  {
    id: "w-turfan",
    word: "TURFAN",
    region: "dogu_turkistan",
    category: "Şehirler",
    difficulty: "orta",
    hint: "Yeraltı Kariz su kanalları ve üzüm bağlarıyla ünlü Doğu Türkistan şehri.",
    extraHint: "Deniz seviyesinin altındaki kurak havzada yer alır.",
    fact: "Turfan’daki yeraltı Kariz su sistemi, çöl ikliminde binlerce yıl tarım yapılmasını sağlayan mühendislik mirasıdır.",
    cardId: "e-history",
  },
  {
    id: "w-hotan",
    word: "HOTAN",
    region: "dogu_turkistan",
    category: "Şehirler",
    difficulty: "orta",
    hint: "Yeşim taşı, ipek dokuması ve el halılarıyla tanınan güney Doğu Türkistan şehri.",
    extraHint: "Taklamakan Çölü’nün güney kıyısında kuruludur.",
    fact: "Hotan, tarih boyunca İpek Yolu’nun en değerli el sanatları ve dokuma merkezlerinden biri olmuştur.",
    cardId: "e-suppression",
  },
  {
    id: "w-urumci",
    word: "URUMÇİ",
    region: "dogu_turkistan",
    category: "Şehirler",
    difficulty: "kolay",
    hint: "Doğu Türkistan’ın bugün en büyük kenti ve idari merkezi.",
    extraHint: "Tanrı Dağları’nın kuzey eteklerinde yer alır.",
    fact: "Urumçi, denize dünyada en uzak büyük şehirlerden biri olarak bilinir.",
    cardId: "e-camps",
  },
  {
    id: "w-yarkent",
    word: "YARKENT",
    region: "dogu_turkistan",
    category: "Şehirler",
    difficulty: "zor",
    hint: "16. yüzyılda Saidiye Hanlığı’na başkentlik yapmış kadim Uygur şehri.",
    extraHint: "On İki Makam geleneğinin derlendiği kültür merkezi.",
    fact: "Yarkent, Uygur klasik müziği On İki Makam’ın sistemleştirildiği tarihi başkenttir.",
    cardId: "e-history",
  },
  {
    id: "w-aksu",
    word: "AKSU",
    region: "dogu_turkistan",
    category: "Şehirler",
    difficulty: "kolay",
    hint: "Tanrı Dağları’ndan doğan ırmağı ve bereketli vahasıyla bilinen Doğu Türkistan şehri.",
    extraHint: "4 harfli, Türkçe “beyaz su” anlamına gelir.",
    fact: "Aksu, İpek Yolu’nun kuzey güzergâhında Kaşgar ile Kuça arasında köprü görevi görmüştür.",
    cardId: "e-detentions",
  },
  {
    id: "w-gulca",
    word: "GULCA",
    region: "dogu_turkistan",
    category: "Şehirler",
    difficulty: "zor",
    hint: "İli Vadisi’nde yer alan, 1997 olaylarıyla hafızalara kazınan Doğu Türkistan şehri.",
    extraHint: "5 harfli, Kazakistan sınırına yakın konumdadır.",
    fact: "İli bölgesinin merkezi Gulca, Doğu Türkistan’ın yakın tarihinde önemli bir hafıza noktasıdır.",
    cardId: "e-camps",
  },

  // ═══ TARİH & KAVRAM ═══
  {
    id: "w-nekbe",
    word: "NEKBE",
    region: "filistin",
    category: "Tarih & Kavram",
    difficulty: "kolay",
    hint: "1948’deki kitlesel yerinden edilme için kullanılan “Büyük Felaket” kavramı.",
    extraHint: "Her yıl 15 Mayıs’ta anılır.",
    fact: "Nekbe, yüzlerce Filistin köyünün boşaltıldığı ve yüz binlerce sivilin mülteci konumuna düştüğü 1948 sürecini ifade eder.",
    cardId: "p-nakba",
  },
  {
    id: "w-sumud",
    word: "SUMUD",
    region: "filistin",
    category: "Tarih & Kavram",
    difficulty: "orta",
    hint: "Filistin kültüründe toprağa tutunma, sarsılmaz sabır ve sebat anlamına gelen kavram.",
    extraHint: "Zeytin ağacıyla sıkça özdeşleştirilir.",
    fact: "Sumud, yalnızca siyasi bir kavram değil; günlük yaşamda kültürü, eğitimi ve umudu ayakta tutma iradesidir.",
    cardId: "p-sumud",
  },
  {
    id: "w-intifada",
    word: "İNTİFADA",
    region: "filistin",
    category: "Tarih & Kavram",
    difficulty: "orta",
    hint: "Arapçada “silkinme, ayağa kalkma” anlamına gelen kitlesel halk hareketi.",
    extraHint: "İlki 1987 yılında başlamıştır.",
    fact: "1987 Birinci İntifadası, sivil itaatsizlik ve boykotu da içeren yaygın bir toplumsal uyanış olarak tarihe geçti.",
    cardId: "p-occupation",
  },
  {
    id: "w-multeci",
    word: "MÜLTECİ",
    region: "filistin",
    category: "Tarih & Kavram",
    difficulty: "kolay",
    hint: "Savaş veya baskı nedeniyle yurdundan ayrılmak zorunda kalan kişi.",
    extraHint: "1948 ve 1967 sonrasında milyonlarca Filistinli bu statüde yaşamaktadır.",
    fact: "Sürgündeki Filistinli aileler kuşaklar boyu kimliklerini ve geri dönüş hafızasını diri tutmuştur.",
    cardId: "p-refugees",
  },
  {
    id: "w-kariz",
    word: "KARİZ",
    region: "dogu_turkistan",
    category: "Tarih & Kavram",
    difficulty: "zor",
    hint: "Doğu Türkistan’da çöl sıcağında buharlaşmayı önleyen yeraltı su kanalı sistemi.",
    extraHint: "Özellikle Turfan havzasında yüzyıllardır kullanılır.",
    fact: "Kariz kanalları, dağlardaki kar sularını yeraltından kilometrelerce taşıyarak vahalara hayat verir.",
    cardId: "e-history",
  },
  {
    id: "w-uygur",
    word: "UYGUR",
    region: "dogu_turkistan",
    category: "Tarih & Kavram",
    difficulty: "kolay",
    hint: "Doğu Türkistan’ın kadim dili, edebiyatı ve kültürüyle öne çıkan Türk halkı.",
    extraHint: "5 harfli, köklü bir yazı ve şehir medeniyetine sahiptir.",
    fact: "Uygurca eğitim ve edebiyatın yaşatılması, kültürel hafızanın gelecek kuşaklara aktarılması için hayati görülür.",
    cardId: "e-documentation",
  },
  {
    id: "w-surgun",
    word: "SÜRGÜN",
    region: "ortak",
    category: "Tarih & Kavram",
    difficulty: "kolay",
    hint: "Bir topluluğun veya kişinin kendi vatanından zorla uzaklaştırılması.",
    extraHint: "Hem Filistin hem Doğu Türkistan edebiyatının temel temalarındandır.",
    fact: "Sürgün deneyimi, diasporadaki yazar ve şairlerin hafızayı diri tutan eserler üretmesine vesile olmuştur.",
    cardId: "e-detentions",
  },
  {
    id: "w-taniklik",
    word: "TANIKLIK",
    region: "ortak",
    category: "Tarih & Kavram",
    difficulty: "orta",
    hint: "Yaşananları birinci ağızdan kayıt altına alıp gelecek kuşaklara aktarma sorumluluğu.",
    extraHint: "Gazeteciler, yazarlar ve hayatta kalanlar aracılığıyla belgeye dönüşür.",
    fact: "Doğrulanmış kişisel tanıklıklar, kapalı bölgelerde olup bitenlerin unutulmasını önleyen en güçlü kayıtlardır.",
    cardId: "e-reeducation",
  },

  // ═══ KÜLTÜR & SEMBOL ═══
  {
    id: "w-zeytin",
    word: "ZEYTİN",
    region: "filistin",
    category: "Kültür & Sembol",
    difficulty: "kolay",
    hint: "Filistin’de bazıları bin yılı aşan, barışın ve toprağa bağlılığın sembolü ağaç.",
    extraHint: "Ekim-Kasım aylarında imeceyle hasat edilir.",
    fact: "Filistin’de zeytin hasadı yalnızca ekonomik bir faaliyet değil, aileleri toprağa bağlayan ortak bir ritüeldir.",
    cardId: "p-sumud",
  },
  {
    id: "w-kefiye",
    word: "KEFİYE",
    region: "filistin",
    category: "Kültür & Sembol",
    difficulty: "kolay",
    hint: "Balık ağı, ticaret yolları ve zeytin yaprağı desenlerini taşıyan geleneksel şal.",
    extraHint: "Siyah-beyaz dokumasıyla dünya çapında dayanışma sembolü olmuştur.",
    fact: "Kefiyenin üzerindeki her geometrik desen Filistin’in denizle, ticaretle ve toprakla kurduğu bağı anlatır.",
    cardId: "p-occupation",
  },
  {
    id: "w-anahtar",
    word: "ANAHTAR",
    region: "filistin",
    category: "Kültür & Sembol",
    difficulty: "kolay",
    hint: "1948’de evlerini terk eden ailelerin geri dönüş umuduyla sakladığı demir sembol.",
    extraHint: "Nesilden nesile emanet olarak devredilir.",
    fact: "Dönüş Anahtarı, Filistinli mültecilerin evlerine ve hafızalarına olan bağlılığının en bilinen simgesidir.",
    cardId: "p-refugees",
  },
  {
    id: "w-aksa",
    word: "AKSA",
    region: "filistin",
    category: "Kültür & Sembol",
    difficulty: "kolay",
    hint: "Müslümanların ilk kıblesi olan Kudüs’teki kutsal mescidin adı (Mescid-i ...).",
    extraHint: "Arapçada “en uzak” anlamına gelir.",
    fact: "Mescid-i Aksa yalnızca tek bir kubbe değil, Kıble Mescidi ve Kubbetü’s-Sahra’yı da içeren tüm Harem-i Şerif’tir.",
    cardId: "p-nakba",
  },
  {
    id: "w-dutar",
    word: "DUTAR",
    region: "dogu_turkistan",
    category: "Kültür & Sembol",
    difficulty: "zor",
    hint: "Uygur müziğinin ve On İki Makam geleneğinin iki telli geleneksel çalgısı.",
    extraHint: "Farsça “iki tel” sözcüğünden gelir.",
    fact: "Dutar, Doğu Türkistan’da ev sohbetlerinden klasik makam icralarına kadar Uygur kültürünün sesidir.",
    cardId: "e-suppression",
  },
  {
    id: "w-divan",
    word: "DİVAN",
    region: "dogu_turkistan",
    category: "Kültür & Sembol",
    difficulty: "orta",
    hint: "Kaşgarlı Mahmud’un Türk dilinin ilk büyük sözlüğüne verdiği ad (...-ı Lügati’t-Türk).",
    extraHint: "11. yüzyılda kaleme alınmıştır.",
    fact: "Divânu Lugâti’t-Türk, Türkçenin zenginliğini ve Doğu Türkistan kültür havzasının ilmi derinliğini belgeler.",
    cardId: "e-documentation",
  },
  {
    id: "w-kutadgu",
    word: "KUTADGU",
    region: "dogu_turkistan",
    category: "Kültür & Sembol",
    difficulty: "zor",
    hint: "Yusuf Has Hacib’in Kaşgar’da sunduğu “mutluluk veren bilgi” eseri (... Bilig).",
    extraHint: "Adalet, akıl, devlet ve ahlak üzerine yazılmış başyapıt.",
    fact: "Kutadgu Bilig, Türk-İslam siyaset ve ahlak düşüncesinin kurucu metinlerinden biri olarak Kaşgar’da sunulmuştur.",
    cardId: "e-history",
  },

  // ═══ BİLİNÇLİ DURUŞ ═══
  {
    id: "w-boykot",
    word: "BOYKOT",
    region: "ortak",
    category: "Bilinçli Duruş",
    difficulty: "kolay",
    hint: "Adaletsizliğe destek veren markalar yerine etik alternatifleri seçme tavrı.",
    extraHint: "Sürdürülebilir alışkanlığa dönüştüğünde gerçek etki üretir.",
    fact: "Kaynaklı ve düzenli boykot, bireysel tüketim tercihlerini barışçıl bir sorumluluk aracına dönüştürür.",
    cardId: "p-gaza",
  },
  {
    id: "w-vicdan",
    word: "VİCDAN",
    region: "ortak",
    category: "Bilinçli Duruş",
    difficulty: "kolay",
    hint: "Zulüm karşısında insanı hakikatin ve mazlumun yanında durmaya çağıran iç ses.",
    extraHint: "Bu oyun merkezinin de ilk kelimesi.",
    fact: "Bilgiyle beslenen vicdan, anlık tepkinin ötesine geçip kalıcı bir sorumluluk bilincine dönüşür.",
    cardId: "p-sumud",
  },
  {
    id: "w-emanet",
    word: "EMANET",
    region: "ortak",
    category: "Bilinçli Duruş",
    difficulty: "kolay",
    hint: "Korumak ve bir sonrakine eksiksiz devretmek üzere üstlenilen değer.",
    extraHint: "Hafıza, dil ve hakikat gelecek kuşaklara devredilen bir sorumluluktur.",
    fact: "Hafızayı doğru kaynaklarla öğrenip paylaşmak, onu sonraki kuşaklara emanet etmenin en somut yoludur.",
    cardId: "e-documentation",
  },
  {
    id: "w-adalet",
    word: "ADALET",
    region: "ortak",
    category: "Bilinçli Duruş",
    difficulty: "kolay",
    hint: "Her insana hakkını teslim etme ve zulme karşı denge kurma ilkesi.",
    extraHint: "Kutadgu Bilig’de hükümdarı temsil eden temel kavram.",
    fact: "Kalıcı barışın temeli, çifte standart olmadan herkes için geçerli olan adalet ilkesidir.",
    cardId: "p-prisoners",
  },
  {
    id: "w-hafiza",
    word: "HAFIZA",
    region: "ortak",
    category: "Bilinçli Duruş",
    difficulty: "orta",
    hint: "Bir halkın tarihini, şehirlerini ve hikâyelerini unutulmaktan koruyan ortak bellek.",
    extraHint: "Okuyarak, izleyerek ve belgeleyerek diri tutulur.",
    fact: "Bir coğrafyanın isimleri ve hikâyeleri hatırlandığı sürece kültürel silinmeye karşı direnç canlı kalır.",
    cardId: "e-reeducation",
  },
];

function shuffle<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Seçilen bölge filtresine göre Kolay -> Orta -> Zor sırasıyla
 * tekrarsız 3 kelimelik seri üretir.
 */
export function pickHangmanSeries(
  filter: HangmanRegionFilter = "all",
  count = 3,
): HangmanEntry[] {
  const pool =
    filter === "all"
      ? HANGMAN_BANK
      : HANGMAN_BANK.filter((e) => e.region === filter || e.region === "ortak");

  const easy = shuffle(pool.filter((e) => e.difficulty === "kolay"));
  const med = shuffle(pool.filter((e) => e.difficulty === "orta"));
  const hard = shuffle(pool.filter((e) => e.difficulty === "zor"));

  const series: HangmanEntry[] = [];
  if (easy[0]) series.push(easy[0]);
  if (med[0]) series.push(med[0]);
  if (hard[0]) series.push(hard[0]);

  const rest = shuffle(pool.filter((e) => !series.some((s) => s.id === e.id)));
  while (series.length < count && rest.length > 0) {
    const next = rest.shift();
    if (next) series.push(next);
  }
  return series.slice(0, count);
}
