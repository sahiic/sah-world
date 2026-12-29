import type { Geography } from "@/lib/awareness";

export type TerritoryId =
  | "ps-kudus"
  | "ps-gazze"
  | "ps-yafa"
  | "ps-hayfa"
  | "ps-nablus"
  | "ps-el-halil"
  | "ps-akka"
  | "ps-ramallah"
  | "ps-cenin"
  | "ps-beytullahim"
  | "dt-kasgar"
  | "dt-turfan"
  | "dt-hotan"
  | "dt-urumci"
  | "dt-yarkent"
  | "dt-aksu"
  | "dt-gulca"
  | "dt-kuca";

export type QuestionTopic =
  | "tarih"
  | "kultur"
  | "cografya"
  | "hukuk"
  | "insan"
  | "boykot";

export type QuestionBase = {
  id: string;
  geography: Geography;
  territoryId: TerritoryId;
  topic: QuestionTopic;
  difficulty: 1 | 2 | 3;
  prompt: string;
  explanation: string;
  sourceName: string;
  sourceUrl: string;
};

export type McqQuestion = QuestionBase & {
  kind: "mcq";
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
};

export type EstimateQuestion = QuestionBase & {
  kind: "estimate";
  correctValue: number;
  unit: string;
  minRange: number;
  maxRange: number;
  /** Solo modda yakınlık başarı eşiği (ör. 10 = ±%10 veya yıl sorusunda ±yıl) */
  toleranceAbs: number;
};

export type ChronologyItem = {
  id: string;
  label: string;
  year: number;
};

export type ChronologyQuestion = QuestionBase & {
  kind: "chronology";
  /** Doğru kronolojik sıradaki (eskiden yeniye) 3 olay */
  items: [ChronologyItem, ChronologyItem, ChronologyItem];
};

export type FactCheckVerdict = "true" | "false" | "unverified";

export type FactCheckQuestion = QuestionBase & {
  kind: "fact_check";
  statement: string;
  verdict: FactCheckVerdict;
};

export type VicdanQuestion =
  | McqQuestion
  | EstimateQuestion
  | ChronologyQuestion
  | FactCheckQuestion;

export const TERRITORY_LABELS: Record<TerritoryId, string> = {
  "ps-kudus": "Kudüs",
  "ps-gazze": "Gazze",
  "ps-yafa": "Yafa",
  "ps-hayfa": "Hayfa",
  "ps-nablus": "Nablus",
  "ps-el-halil": "El-Halil",
  "ps-akka": "Akka",
  "ps-ramallah": "Ramallah",
  "ps-cenin": "Cenin",
  "ps-beytullahim": "Beytüllahim",
  "dt-kasgar": "Kaşgar",
  "dt-turfan": "Turfan",
  "dt-hotan": "Hotan",
  "dt-urumci": "Urumçi",
  "dt-yarkent": "Yarkent",
  "dt-aksu": "Aksu",
  "dt-gulca": "Gulca",
  "dt-kuca": "Kuça",
};

const SRC = {
  dhNakba: { name: "Dijital Hafıza · Büyük Felaket", url: "https://www.dijitalhafiza.com/video-belgeseller/buyuk-felaket" },
  dhRefugees: { name: "Dijital Hafıza · Filistinli Mülteciler", url: "https://www.dijitalhafiza.com/kavramlar-sozlugu/filistinli-multeciler" },
  dhPress: { name: "Dijital Hafıza · Hind Khoudary", url: "https://www.dijitalhafiza.com/biyografiler/hind-khoudary" },
  dhDetention: { name: "Dijital Hafıza · İdari Tutukluluk", url: "https://www.dijitalhafiza.com/kavramlar-sozlugu/idari-tutukluluk" },
  dhDt1759: { name: "Dijital Hafıza · 1759 Mançu İstilası", url: "https://doguturkistan.dijitalhafiza.com/zaman-tuneli/1759-mancularin-ilk-dogu-turkistan-istilasi" },
  dhDtCamps: { name: "Dijital Hafıza · Toplama Kampları", url: "https://doguturkistan.dijitalhafiza.com/kavramlar-sozlugu/toplama-kamplari" },
  dhDtTestimony: { name: "Dijital Hafıza · Göç Tanıklığı", url: "https://doguturkistan.dijitalhafiza.com/kose-yazilari/bir-dogu-turkistanlinin-yasadiklari" },
  dhDtReedu: { name: "Dijital Hafıza · Yeniden Eğitim", url: "https://doguturkistan.dijitalhafiza.com/kavramlar-sozlugu/yeniden-egitim" },
  dhDtAyup: { name: "Dijital Hafıza · Abduweli Ayup", url: "https://doguturkistan.dijitalhafiza.com/biyografiler/abdulweli-ayup" },
  tdvKudus: { name: "TDV İslam Ansiklopedisi · Kudüs", url: "https://islamansiklopedisi.org.tr/kudus" },
  tdvKasgar: { name: "TDV İslam Ansiklopedisi · Kaşgar", url: "https://islamansiklopedisi.org.tr/kasgar" },
  tdvDivan: { name: "TDV İslam Ansiklopedisi · Divânu Lugâti't-Türk", url: "https://islamansiklopedisi.org.tr/divanu-lugatit-turk" },
  tdvKutadgu: { name: "TDV İslam Ansiklopedisi · Kutadgu Bilig", url: "https://islamansiklopedisi.org.tr/kutadgu-bilig" },
  tdvAkka: { name: "TDV İslam Ansiklopedisi · Akka", url: "https://islamansiklopedisi.org.tr/akka" },
  tdvGazze: { name: "TDV İslam Ansiklopedisi · Gazze", url: "https://islamansiklopedisi.org.tr/gazze" },
  tdvNablus: { name: "TDV İslam Ansiklopedisi · Nablus", url: "https://islamansiklopedisi.org.tr/nablus" },
  tdvHalil: { name: "TDV İslam Ansiklopedisi · Halilürrahman", url: "https://islamansiklopedisi.org.tr/halilurrahman" },
  tdvYarkent: { name: "TDV İslam Ansiklopedisi · Yarkend", url: "https://islamansiklopedisi.org.tr/yarkend" },
  tdvTurfan: { name: "TDV İslam Ansiklopedisi · Turfan", url: "https://islamansiklopedisi.org.tr/turfan" },
  tdvHotan: { name: "TDV İslam Ansiklopedisi · Hoten", url: "https://islamansiklopedisi.org.tr/hoten" },
  unUnrwa: { name: "UNRWA · Filistinli Mülteciler", url: "https://www.unrwa.org/palestine-refugees" },
  unescoTatriz: { name: "UNESCO · Filistin Tatriz Sanatı", url: "https://ich.unesco.org/en/RL/the-art-of-embroidery-in-palestine-practices-skills-knowledge-and-rituals-01722" },
  unescoMuqam: { name: "UNESCO · Uygur On İki Makam", url: "https://ich.unesco.org/en/RL/uyghur-muqam-of-xinjiang-00109" },
  icrcGeneva: { name: "ICRC · 4. Cenevre Sözleşmesi", url: "https://ihl-databases.icrc.org/en/ihl-treaties/gciv-1949" },
  boykot: { name: "Boykot Dedektifi", url: "https://boykotdedektifi.org" },
} as const;

// ═════════════════════════════════════════════════════════════════════════════
// 1. NİTELİKLİ ÇOKTAN SEÇMELİ SORULAR (64 adet — 32 Filistin + 32 Doğu Türkistan)
// ═════════════════════════════════════════════════════════════════════════════
const MCQ_QUESTIONS: McqQuestion[] = [
  // --- FİLİSTİN MCQ (32) ---
  {
    id: "q-ps-mcq-01", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 1, kind: "mcq",
    prompt: "Filistin tarihinde 1948 yılında yaşanan kitlesel yerinden edilmeyi tanımlayan 'Nekbe' kavramı ne anlama gelir?",
    options: ["Büyük Felaket", "İkinci Göç", "Kuşatma Yılı", "Sınır Anlaşması"],
    correctIndex: 0,
    explanation: "Arapçada 'Büyük Felaket' anlamına gelen Nekbe, 1948’de yüz binlerce Filistinlinin yurdundan edilmesini ifade eder.",
    sourceName: SRC.dhNakba.name, sourceUrl: SRC.dhNakba.url,
  },
  {
    id: "q-ps-mcq-02", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 1, kind: "mcq",
    prompt: "Filistinli mülteciliğinin iki büyük tarihsel kırılma eşiği hangi iki yılda gerçekleşmiştir?",
    options: ["1917 ve 1948", "1948 ve 1967", "1967 ve 1987", "1948 ve 1993"],
    correctIndex: 1,
    explanation: "Kaynaklar Filistinli mülteciliğini 1948 Nekbesi ve 1967 Haziran Savaşı (Naksa) ile ilişkilendirir.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },
  {
    id: "q-ps-mcq-03", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 1, kind: "mcq",
    prompt: "Mescid-i Aksa haremi kavramı doğru tanımıyla aşağıdakilerden hangisini kapsar?",
    options: ["Yalnızca Altın Kubbeli Kubbetü’s-Sahra’yı", "Yalnızca Kıble Mescidi binasını", "144 dönümlük sur içi kutsal alanın tamamını", "Yalnızca Burak Duvarı çevresini"],
    correctIndex: 2,
    explanation: "Mescid-i Aksa tek bir bina değil; Kubbetü’s-Sahra, Kıble Mescidi, avlular ve medreseler dâhil 144 dönümlük alanın tamamıdır.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-mcq-04", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "1917’de İngiltere Dışişleri Bakanı tarafından yayımlanan ve Filistin’in geleceğinde kırılma yaratan belge hangisidir?",
    options: ["Sykes-Picot Haritası", "Balfour Deklarasyonu", "Oslo İlkeleri", "Camp David Metni"],
    correctIndex: 1,
    explanation: "2 Kasım 1917 tarihli Balfour Deklarasyonu, İngiltere’nin Filistin topraklarına ilişkin dönüm noktası niteliğindeki bildirgesidir.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-mcq-05", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "Osmanlı Devleti Kudüs’ü hangi padişah döneminde ve hangi savaşın ardından idaresine katmıştır?",
    options: ["Fatih Sultan Mehmed · Otlukbeli", "Yavuz Sultan Selim · Mercidabık", "Kanuni Sultan Süleyman · Mohaç", "II. Bayezid · Çaldıran"],
    correctIndex: 1,
    explanation: "Yavuz Sultan Selim’in 1516 Mercidabık zaferi sonrası Kudüs Osmanlı idaresine geçmiş ve 401 yıl bu yönetim altında kalmıştır.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-mcq-06", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 1, kind: "mcq",
    prompt: "1187 Hıttin Zaferi’nin ardından Kudüs’ü fethederek şehir halkına eman (can güvenliği) veren komutan kimdir?",
    options: ["Nureddin Zengi", "Sultan Baybars", "Selahaddin Eyyubi", "Kılıç Arslan"],
    correctIndex: 2,
    explanation: "Selahaddin Eyyubi 1187’de Kudüs’ü teslim aldığında sivil halka dokunulmaması ve ibadethanelerin korunması emrini verdi.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-mcq-07", geography: "filistin", territoryId: "ps-kudus", topic: "hukuk", difficulty: 2, kind: "mcq",
    prompt: "Filistin bağlamında 'İdari Tutukluluk' (Administrative Detention) uygulamasının en belirgin hukuki özelliği nedir?",
    options: ["Sadece para cezası kesilmesi", "Resmî suçlama ve yargılama olmadan gizli dosyayla gözaltı", "Yalnızca sınır kapısında geçici kimlik kontrolü", "Sivil mahkemede açık jüri yargılaması"],
    correctIndex: 1,
    explanation: "İdari tutuklulukta kişi, kendisinin ve avukatının erişemediği gizli dosya gerekçesiyle suçlama yöneltilmeden tutulabilir.",
    sourceName: SRC.dhDetention.name, sourceUrl: SRC.dhDetention.url,
  },
  {
    id: "q-ps-mcq-08", geography: "filistin", territoryId: "ps-kudus", topic: "hukuk", difficulty: 3, kind: "mcq",
    prompt: "İşgal altındaki topraklara işgalci gücün kendi sivil nüfusunu nakletmesini açıkça yasaklayan uluslararası belge hangisidir?",
    options: ["4. Cenevre Sözleşmesi (49. Madde)", "1951 Mülteciler Sözleşmesi", "Kyoto Protokolü", "Viyana Konsolosluk Sözleşmesi"],
    correctIndex: 0,
    explanation: "1949 tarihli 4. Cenevre Sözleşmesi’nin 49. maddesi işgal altındaki toprağa sivil nüfus taşınmasını yasaklar.",
    sourceName: SRC.icrcGeneva.name, sourceUrl: SRC.icrcGeneva.url,
  },
  {
    id: "q-ps-mcq-09", geography: "filistin", territoryId: "ps-gazze", topic: "insan", difficulty: 1, kind: "mcq",
    prompt: "Dijital Hafıza biyografisinde saha haberciliği ve 2015’te katıldığı 'We Are Not Numbers' girişimiyle tanıtılan Filistinli gazeteci kimdir?",
    options: ["Şirin Ebu Akile", "Hind Khoudary", "Lina el-Alami", "Meryem el-Hatib"],
    correctIndex: 1,
    explanation: "Hind Khoudary, 2015’te genç yazarları destekleyen We Are Not Numbers programına katılmış ve Gazze’den saha haberciliği yapmıştır.",
    sourceName: SRC.dhPress.name, sourceUrl: SRC.dhPress.url,
  },
  {
    id: "q-ps-mcq-10", geography: "filistin", territoryId: "ps-gazze", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Gazze Şeridi coğrafi olarak hangi denizin kıyısında yer alır ve hangi iki komşuyla kara sınırına sahiptir?",
    options: ["Kızıldeniz · Ürdün ve Mısır", "Akdeniz · İsrail ve Mısır", "Akdeniz · Lübnan ve Suriye", "Ölü Deniz · Ürdün ve İsrail"],
    correctIndex: 1,
    explanation: "Gazze Şeridi Akdeniz kıyısında bulunur; güneybatıda Mısır (Refah kapısı), kuzey ve doğuda İsrail ile çevrilidir.",
    sourceName: SRC.tdvGazze.name, sourceUrl: SRC.tdvGazze.url,
  },
  {
    id: "q-ps-mcq-11", geography: "filistin", territoryId: "ps-gazze", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "İslam hukuk tarihinde Şâfiî mezhebinin kurucusu İmam Şâfiî’nin doğum yeri olan kadim Filistin şehri hangisidir?",
    options: ["Nablus", "Gazze", "Hayfa", "Akka"],
    correctIndex: 1,
    explanation: "İmam Muhammed b. İdrîs eş-Şâfiî, hicrî 150 (miladî 767) yılında Gazze’de dünyaya gelmiştir.",
    sourceName: SRC.tdvGazze.name, sourceUrl: SRC.tdvGazze.url,
  },
  {
    id: "q-ps-mcq-12", geography: "filistin", territoryId: "ps-yafa", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "19. yüzyıldan itibaren tarımsal kalitesiyle dünyaya ün salan ve Filistinli çiftçilerin emeğini simgeleyen ürün hangi şehirle anılır?",
    options: ["Yafa Portakalı", "Cenin Hurması", "Akka İnciri", "Beytüllahim Üzümü"],
    correctIndex: 0,
    explanation: "Yafa portakalı, 1948 öncesinde Filistin’in en canlı liman ve tarım kentlerinden Yafa’nın dünyaca ünlü markasıydı.",
    sourceName: SRC.dhNakba.name, sourceUrl: SRC.dhNakba.url,
  },
  {
    id: "q-ps-mcq-13", geography: "filistin", territoryId: "ps-hayfa", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "Filistinli yazar Gassan Kanafani’nin 1948 sonrası sürgün ve kimlik acısını anlattığı ünlü uzun hikâyesi hangi liman şehrinin adını taşır?",
    options: ["Yafa’dan Mektuplar", "Hayfa’ya Dönüş", "Akka’nın Kapıları", "Gazze’de Sabah"],
    correctIndex: 1,
    explanation: "Gassan Kanafani’nin 1969 tarihli 'Hayfa’ya Dönüş' (Âid ilâ Hayfa) eseri Filistin edebiyatının başyapıtlarındandır.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },
  {
    id: "q-ps-mcq-14", geography: "filistin", territoryId: "ps-nablus", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "Batı Şeria’da yüzlerce yıllık el yapımı zeytinyağlı sabun atölyeleri ve özgün künefesiyle tanınan şehir hangisidir?",
    options: ["Ramallah", "Nablus", "Cenin", "Beytüllahim"],
    correctIndex: 1,
    explanation: "Gerizim ve Ebal dağları arasındaki Nablus, geleneksel Nablus sabunu ve mutfak kültürüyle ünlüdür.",
    sourceName: SRC.tdvNablus.name, sourceUrl: SRC.tdvNablus.url,
  },
  {
    id: "q-ps-mcq-15", geography: "filistin", territoryId: "ps-el-halil", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "Hz. İbrahim Camii’ne ev sahipliği yapan ve geleneksel el yapımı cam-seramik sanatıyla tanınan Filistin şehri hangisidir?",
    options: ["El-Halil", "Akka", "Yafa", "Nablus"],
    correctIndex: 0,
    explanation: "El-Halil (Halilürrahman), Hz. İbrahim’in makamı ve kadim Osmanlı çarşısıyla Filistin’in en eski şehirlerindendir.",
    sourceName: SRC.tdvHalil.name, sourceUrl: SRC.tdvHalil.url,
  },
  {
    id: "q-ps-mcq-16", geography: "filistin", territoryId: "ps-akka", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "1799 yılında Napolyon Bonapart’ın kuşatmasına Cezzar Ahmed Paşa komutasındaki Osmanlı savunmasıyla direnen Filistin kıyı şehri hangisidir?",
    options: ["Yafa", "Hayfa", "Akka", "Gazze"],
    correctIndex: 2,
    explanation: "Akka surları 1799’da Napolyon’un Doğu seferini durdurmuş; şehirdeki Cezzar Ahmed Paşa Camii günümüze kadar ulaşmıştır.",
    sourceName: SRC.tdvAkka.name, sourceUrl: SRC.tdvAkka.url,
  },
  {
    id: "q-ps-mcq-17", geography: "filistin", territoryId: "ps-ramallah", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "Filistin’in dünyaca tanınan millî şairi Mahmud Derviş’in anıt mezarı ve müzesi hangi şehirde bulunur?",
    options: ["Gazze", "Ramallah", "El-Halil", "Cenin"],
    correctIndex: 1,
    explanation: "Kudüs’ün kuzeyindeki Ramallah, Mahmud Derviş Müzesi ve çağdaş Filistin kültür kurumlarıyla bilinir.",
    sourceName: SRC.dhPress.name, sourceUrl: SRC.dhPress.url,
  },
  {
    id: "q-ps-mcq-18", geography: "filistin", territoryId: "ps-kudus", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "Filistin kültüründe 'Sumud' kavramı en doğru biçimde neyi ifade eder?",
    options: ["Toprağa tutunma, sarsılmaz sabır ve sebat", "Yalnızca uluslararası ateşkes antlaşması", "Geleneksel tarım hasadı festivali", "Eski sur kapılarının mimari adı"],
    correctIndex: 0,
    explanation: "Sumud; zorluklara rağmen kimliği, eğitimi, kültürü ve toprağa bağlılığı vakarla ayakta tutma iradesidir.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },
  {
    id: "q-ps-mcq-19", geography: "filistin", territoryId: "ps-kudus", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "Geleneksel Filistin kefiyesindeki üç ana geometrik desen sırasıyla neleri simgeler?",
    options: ["Çöl kumunu, develeri ve kervanları", "Balık ağını (Akdeniz), ticaret yollarını ve zeytin yapraklarını", "Dağ zirvelerini, kar yağışını ve ırmakları", "Yalnızca Osmanlı tuğrası hatlarını"],
    correctIndex: 1,
    explanation: "Kefiyedeki balık ağı Akdeniz’i, kalın şeritler tarihi ticaret yollarını, yaprak motifleri ise zeytin ağaçlarıyla sabrı simgeler.",
    sourceName: SRC.unescoTatriz.name, sourceUrl: SRC.unescoTatriz.url,
  },
  {
    id: "q-ps-mcq-20", geography: "filistin", territoryId: "ps-beytullahim", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "UNESCO Somut Olmayan Kültürel Miras listesine alınan ve her Filistin köyünün kendine özgü desenini taşıyan nakış sanatı hangisidir?",
    options: ["Tatriz", "Ebru", "Tezhip", "Suzani"],
    correctIndex: 0,
    explanation: "Tatriz, 2021’de UNESCO tarafından tescil edilen ve Filistinli kadınların kuşaktan kuşağa aktardığı geleneksel nakış sanatıdır.",
    sourceName: SRC.unescoTatriz.name, sourceUrl: SRC.unescoTatriz.url,
  },
  {
    id: "q-ps-mcq-21", geography: "filistin", territoryId: "ps-cenin", topic: "insan", difficulty: 2, kind: "mcq",
    prompt: "Karikatürlerinde yüzü dünyaya dönük olmayan, ellerini arkasında bağlamış 10 yaşındaki 'Hanzala' karakterini kim çizmiştir?",
    options: ["Mahmud Derviş", "Naci el-Ali", "Gassan Kanafani", "Edward Said"],
    correctIndex: 1,
    explanation: "Filistinli karikatürist Naci el-Ali, 10 yaşındayken sürgün edildiği yılı simgeleyen Hanzala’yı vicdanın sesi olarak çizmiştir.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },
  {
    id: "q-ps-mcq-22", geography: "filistin", territoryId: "ps-kudus", topic: "hukuk", difficulty: 2, kind: "mcq",
    prompt: "Birleşmiş Milletler tarafından 1949’da Filistinli mültecilerin eğitim, sağlık ve temel ihtiyaçları için kurulan kuruluş hangisidir?",
    options: ["UNESCO", "UNRWA", "UNICEF", "UNHCR"],
    correctIndex: 1,
    explanation: "UNRWA (BM Yakın Doğu’daki Filistinli Mültecilere Yardım ve Bayındırlık Ajansı) 1949’da kurulmuştur.",
    sourceName: SRC.unUnrwa.name, sourceUrl: SRC.unUnrwa.url,
  },
  {
    id: "q-ps-mcq-23", geography: "filistin", territoryId: "ps-kudus", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "1948’de evlerinden ayrılan Filistinli ailelerin kuşaktan kuşağa sakladığı 'Demir Anahtar' neyin sembolüdür?",
    options: ["Şehir surlarının ticaret vergisinin", "Geri dönüş hakkı ve ev hafızasının", "Zeytin hasadı döneminin", "Osmanlı tapu mührünün"],
    correctIndex: 1,
    explanation: "Kısa süre sonra dönecekleri umuduyla kapılarını kilitleyip yanlarına aldıkları anahtarlar, kuşaklar boyu dönüş iradesinin simgesi olmuştur.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },
  {
    id: "q-ps-mcq-24", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "Arapçada 'silkinme, ayağa kalkma' anlamına gelen ve ilki 1987’de başlayan toplumsal hareketin adı nedir?",
    options: ["Nekbe", "Naksa", "İntifada", "Hicret"],
    correctIndex: 2,
    explanation: "1987’de başlayan Birinci İntifada; grev, boykot ve sivil itaatsizliği de içeren kitlesel bir halk uyanışıydı.",
    sourceName: SRC.dhNakba.name, sourceUrl: SRC.dhNakba.url,
  },
  {
    id: "q-ps-mcq-25", geography: "filistin", territoryId: "ps-beytullahim", topic: "cografya", difficulty: 2, kind: "mcq",
    prompt: "Kudüs’ün hemen güneyinde yer alan, tarihi taş mimarisi ve zeytin ağacı oymacılığıyla tanınan Batı Şeria şehri hangisidir?",
    options: ["Beytüllahim", "Akka", "Hayfa", "Cenin"],
    correctIndex: 0,
    explanation: "Beytüllahim, Kudüs’e yaklaşık 10 km mesafede yer alır ve el yapımı zeytin ağacı sanatıyla da bilinir.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-mcq-26", geography: "filistin", territoryId: "ps-cenin", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "Batı Şeria’nın kuzeyindeki Cenin mülteci kampı, 1948’de yerinden edilen ailelerin yerleşmesiyle hangi on yılda kurulmuştur?",
    options: ["1930’lar", "1950’ler (1953)", "1970’ler", "1990’lar"],
    correctIndex: 1,
    explanation: "Cenin mülteci kampı, özellikle Hayfa ve Karmel çevresinden yerinden edilen aileler için 1953’te kurulmuştur.",
    sourceName: SRC.unUnrwa.name, sourceUrl: SRC.unUnrwa.url,
  },
  {
    id: "q-ps-mcq-27", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 3, kind: "mcq",
    prompt: "Kudüs’ün bugün de ayakta olan görkemli Eski Şehir surları hangi Osmanlı padişahı döneminde yeniden inşa edilmiştir?",
    options: ["Yavuz Sultan Selim", "Kanuni Sultan Süleyman", "IV. Murad", "II. Abdülhamid"],
    correctIndex: 1,
    explanation: "Kudüs’ün 4 kilometreyi aşan tarihi surları 1537–1541 yıllarında Kanuni Sultan Süleyman’ın emriyle inşa edilmiştir.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-mcq-28", geography: "filistin", territoryId: "ps-gazze", topic: "boykot", difficulty: 1, kind: "mcq",
    prompt: "Bilinçli tüketim (boykot) hareketini sürdürülebilir kılan en sağlıklı yaklaşım aşağıdakilerden hangisidir?",
    options: ["Yalnızca bir hafta boyunca tüm alışverişi durdurmak", "Doğrulanmış kaynaklardan kontrol edip kalıcı yerel alternatifler benimsemek", "Kaynağı belirsiz sosyal medya listelerini kontrolsüz paylaşmak", "Sadece tek bir ürün kategorisine odaklanmak"],
    correctIndex: 1,
    explanation: "Kalıcı etki, doğrulanabilir kaynaklara dayanan ve günlük yaşamda sürdürülebilen yerel alternatif tercihlerle oluşur.",
    sourceName: SRC.boykot.name, sourceUrl: SRC.boykot.url,
  },
  {
    id: "q-ps-mcq-29", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 3, kind: "mcq",
    prompt: "İslam tarihinde Kudüs’ün ilk fethi (638) sırasında şehir halkına 'Emânnâme' (Ahitname) veren halife kimdir?",
    options: ["Hz. Ebû Bekir", "Hz. Ömer", "Hz. Osman", "Hz. Ali"],
    correctIndex: 1,
    explanation: "Hz. Ömer 638 yılında Kudüs’ü bizzat teslim almış ve şehir sakinlerinin can, mal ve ibadet güvenliğini teminat altına almıştır.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-mcq-30", geography: "filistin", territoryId: "ps-gazze", topic: "insan", difficulty: 2, kind: "mcq",
    prompt: "Hind Khoudary’nin katıldığı 'We Are Not Numbers' (Sayı Değiliz) girişiminin temel amacı nedir?",
    options: ["Gazze’nin nüfus sayımını yürütmek", "Genç Filistinli yazarların insan hikâyelerini dünyaya doğrudan aktarmasını desteklemek", "Uluslararası spor turnuvaları düzenlemek", "Yalnızca arkeolojik kazı raporları yayımlamak"],
    correctIndex: 1,
    explanation: "Girişim, haber bültenlerinde istatistiğe indirgenen sivillerin gerçek hayat hikâyelerini genç yazarların kaleminden anlatır.",
    sourceName: SRC.dhPress.name, sourceUrl: SRC.dhPress.url,
  },
  {
    id: "q-ps-mcq-31", geography: "filistin", territoryId: "ps-el-halil", topic: "tarih", difficulty: 3, kind: "mcq",
    prompt: "Osmanlı döneminde Kudüs ve El-Halil gibi şehirlerde yoksullara her gün sıcak yemek dağıtan vakıf mutfaklarına ne ad verilirdi?",
    options: ["Kervansaray", "İmarethane (Haseki Sultan İmareti)", "Bedesten", "Muvakkithane"],
    correctIndex: 1,
    explanation: "Kanuni’nin eşi Hürrem Sultan tarafından 1552’de Kudüs’te kurulan Haseki Sultan İmareti yüzyıllar boyunca ihtiyaç sahiplerine yemek dağıtmıştır.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-mcq-32", geography: "filistin", territoryId: "ps-kudus", topic: "hukuk", difficulty: 2, kind: "mcq",
    prompt: "1967 Haziran Savaşı’nın Arap dünyası ve Filistin hafızasındaki yerleşik adı aşağıdakilerden hangisidir?",
    options: ["Nekbe (Büyük Felaket)", "Naksa (Gerileme / Yenilgi)", "İntifada (Uyanış)", "Sumud (Sebat)"],
    correctIndex: 1,
    explanation: "1948’e 'Nekbe', Doğu Kudüs, Batı Şeria ve Gazze’nin işgal edildiği 1967 Haziran Savaşı’na ise 'Naksa' denir.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },

  // --- DOĞU TÜRKİSTAN MCQ (32) ---
  {
    id: "q-dt-mcq-01", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 1, kind: "mcq",
    prompt: "Dijital Hafıza zaman tüneline göre Mançuların ilk Doğu Türkistan istilası hangi yılda gerçekleşmiştir?",
    options: ["1659", "1759", "1859", "1949"],
    correctIndex: 1,
    explanation: "Mançular önce 1755’te Cungarya’yı ele geçirmiş, ardından 1759’da güneye inerek Doğu Türkistan’ı istila etmiştir.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-mcq-02", geography: "dogu_turkistan", territoryId: "dt-gulca", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "Mançular 1759’da güneydeki Tarım Havzası’na inmeden dört yıl önce (1755) kuzeydeki hangi bölgeyi kontrol altına almıştır?",
    options: ["Fergana", "Cungarya", "Mâverâünnehir", "Horasan"],
    correctIndex: 1,
    explanation: "Tarihsel akışta Mançular 1755’te Cungarya’yı ele geçirmiş, 1759’da güneye ilerlemiştir.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-mcq-03", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "Türk dilinin ilk ansiklopedik sözlüğü ve ilk Türk dünyası haritasını içeren 'Divânu Lugâti’t-Türk' kimin eseridir?",
    options: ["Yusuf Has Hâcib", "Kaşgarlı Mahmud", "Ali Şîr Nevâî", "Edib Ahmed Yüknekî"],
    correctIndex: 1,
    explanation: "Kaşgarlı Mahmud, 1072–1074 arasında yazdığı Divânu Lugâti’t-Türk ile Türk lehçelerini ve coğrafyasını kayıt altına almıştır.",
    sourceName: SRC.tdvDivan.name, sourceUrl: SRC.tdvDivan.url,
  },
  {
    id: "q-dt-mcq-04", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "1069 yılında Kaşgar’da Karahanlı hükümdarına sunulan ve adaletli devlet yönetimini işleyen eser hangisidir?",
    options: ["Atabetü’l-Hakâyık", "Kutadgu Bilig", "Dîvân-ı Hikmet", "Siyâsetnâme"],
    correctIndex: 1,
    explanation: "Yusuf Has Hâcib’in yazdığı Kutadgu Bilig ('Mutluluk Veren Bilgi'), Türk-İslam edebiyatının ilk büyük siyasetnamesidir.",
    sourceName: SRC.tdvKutadgu.name, sourceUrl: SRC.tdvKutadgu.url,
  },
  {
    id: "q-dt-mcq-05", geography: "dogu_turkistan", territoryId: "dt-turfan", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "Turfan’da çöl sıcağında kar sularının buharlaşmadan vahaya ulaşmasını sağlayan geleneksel yeraltı su kanalı sistemine ne ad verilir?",
    options: ["Kariz", "Şadırvan", "Bent", "Su Kemeri"],
    correctIndex: 0,
    explanation: "Kariz (Kehriz) yeraltı kanalları, Tanrı Dağları’ndan gelen suları kilometrelerce yerin altından Turfan’ın üzüm bağlarına taşır.",
    sourceName: SRC.tdvTurfan.name, sourceUrl: SRC.tdvTurfan.url,
  },
  {
    id: "q-dt-mcq-06", geography: "dogu_turkistan", territoryId: "dt-yarkent", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "16. yüzyılda Yarkent merkezli Saidiye Hanlığı döneminde Amannisa Hanım’ın katkısıyla sistemleştirilen ve UNESCO mirasına giren müzik geleneği hangisidir?",
    options: ["Dombra Destanı", "On İki Makam (Muqam)", "Kıssa-i Yusuf", "Küy Geleneği"],
    correctIndex: 1,
    explanation: "Uygur On İki Makam geleneği, şiir, musiki ve edebiyatı birleştiren köklü bir sanat mirası olarak UNESCO listesinde yer alır.",
    sourceName: SRC.unescoMuqam.name, sourceUrl: SRC.unescoMuqam.url,
  },
  {
    id: "q-dt-mcq-07", geography: "dogu_turkistan", territoryId: "dt-hotan", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "Taklamakan Çölü’nün güney kıyısındaki Hotan şehri tarih boyunca özellikle hangi iki ürünle İpek Yolu’nda ün kazanmıştır?",
    options: ["Bakır ve çini", "Yeşim taşı ve etles (atlas) ipeği", "Baharat ve kahve", "Zeytinyağı ve cam"],
    correctIndex: 1,
    explanation: "Hotan, nehir yataklarından çıkarılan beyaz yeşim taşı, halıları ve doğal boyalı etles ipeğiyle İpek Yolu’nun simgesidir.",
    sourceName: SRC.tdvHotan.name, sourceUrl: SRC.tdvHotan.url,
  },
  {
    id: "q-dt-mcq-08", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Doğu Türkistan’ın günümüzdeki en büyük kenti ve dünya coğrafyasında 'okyanusa en uzak büyük şehir' olarak bilinen merkez hangisidir?",
    options: ["Kaşgar", "Urumçi", "Hotan", "Aksu"],
    correctIndex: 1,
    explanation: "Tanrı Dağları’nın kuzey eteklerindeki Urumçi, herhangi bir açık denize yaklaşık 2.500 km mesafeyle karasal merkezdedir.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-mcq-09", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "insan", difficulty: 1, kind: "mcq",
    prompt: "Dijital Hafıza biyografisinde Uygurca anaokulları açarak ana dil eğitimini savunduğu aktarılan dilbilimci kimdir?",
    options: ["Abduweli Ayup", "İsa Yusuf Alptekin", "Mehmet Emin Buğra", "İlham Tohti"],
    correctIndex: 0,
    explanation: "Dilbilimci Abduweli Ayup, 2011’deki eğitiminin ardından Uygurca çocuk okulları açarak dilin kuşaklara aktarımına odaklanmıştır.",
    sourceName: SRC.dhDtAyup.name, sourceUrl: SRC.dhDtAyup.url,
  },
  {
    id: "q-dt-mcq-10", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "hukuk", difficulty: 1, kind: "mcq",
    prompt: "Doğu Türkistan’daki toplama kampları resmî söylemde hangi adlandırmayla sunulmaktadır?",
    options: ["Bölgesel Kültür Köyü", "Mesleki Eğitim ve Öğretim Merkezi", "Tarım Kooperatifi Enstitüsü", "Açık Öğretim Kampüsü"],
    correctIndex: 1,
    explanation: "Kaynaklar, yargı süreci olmadan özgürlükten alıkoyma uygulamalarının resmî dilde 'Mesleki Eğitim ve Öğretim Merkezi' diye anıldığını belirtir.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-mcq-11", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "hukuk", difficulty: 2, kind: "mcq",
    prompt: "Dijital Hafıza’nın 'Yeniden Eğitim' maddesi baskı politikalarını öncelikle hangi temel hak bağlamında ele alır?",
    options: ["Ulaşım ve şehir planlaması", "Dinî inanç, kültür ve vicdan özgürlüğü", "Vergi ve gümrük düzenlemeleri", "Yalnızca üniversite kontenjanları"],
    correctIndex: 1,
    explanation: "Madde, Uygurların inançlarıyla bağdaşmayan uygulamalara zorlanmasını din ve vicdan özgürlüğü ekseninde inceler.",
    sourceName: SRC.dhDtReedu.name, sourceUrl: SRC.dhDtReedu.url,
  },
  {
    id: "q-dt-mcq-12", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "10. yüzyılda Karahanlılar devletinde İslamiyet’i resmî din olarak kabul eden ilk Türk hükümdarı kimdir?",
    options: ["Bilge Kağan", "Satuk Buğra Han", "Sultan Alparslan", "Timur Han"],
    correctIndex: 1,
    explanation: "Abdülkerim Satuk Buğra Han’ın İslamiyet’i kabulüyle Kaşgar merkezli Karahanlılar büyük bir Türk-İslam medeniyeti kurmuştur.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-mcq-13", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "12 Kasım 1933 tarihinde ilan edilen Birinci Doğu Türkistan İslam Cumhuriyeti’nin başkenti hangi kadim şehirdi?",
    options: ["Urumçi", "Kaşgar", "Turfan", "Aksu"],
    correctIndex: 1,
    explanation: "1933’te ilan edilen ilk cumhuriyetin merkezi Kaşgar’dı; 1944’teki ikinci cumhuriyetin merkezi ise Gulca olmuştur.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-mcq-14", geography: "dogu_turkistan", territoryId: "dt-gulca", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "1944–1949 yılları arasında varlık gösteren İkinci Doğu Türkistan Cumhuriyeti hangi şehir merkezli olarak kurulmuştur?",
    options: ["Hotan", "Gulca (İli)", "Turfan", "Kuça"],
    correctIndex: 1,
    explanation: "İli Vadisi’ndeki Gulca şehri 1944’te kurulan ikinci cumhuriyetin merkezi ve 1997 olaylarının hafıza noktasıdır.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-mcq-15", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "1442 yılında inşa edilen ve yüzyıllardır Kaşgar’ın bayram namazlarıyla simgeleşen tarihi camisinin adı nedir?",
    options: ["İydgah Camii", "Kalan Camii", "Bibi Hanım Camii", "Gök Mescid"],
    correctIndex: 0,
    explanation: "Kaşgar’ın kalbindeki İydgah ('Bayram Yeri') Camii, Doğu Türkistan İslam mimarisinin en önemli yapılarındandır.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-mcq-16", geography: "dogu_turkistan", territoryId: "dt-yarkent", topic: "tarih", difficulty: 3, kind: "mcq",
    prompt: "1514 yılında Sultan Said Han tarafından kurulan ve Yarkent’i kültür başkenti yapan devlet hangisidir?",
    options: ["Karahanlılar", "Saidiye Hanlığı (Yarkent Hanlığı)", "Gazneliler", "Çağatay Beyliği"],
    correctIndex: 1,
    explanation: "Saidiye Hanlığı döneminde Yarkent; musiki, hat, edebiyat ve vakıf kurumlarıyla Doğu Türkistan’da parlak bir devir yaşadı.",
    sourceName: SRC.tdvYarkent.name, sourceUrl: SRC.tdvYarkent.url,
  },
  {
    id: "q-dt-mcq-17", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 3, kind: "mcq",
    prompt: "19. yüzyılın ikinci yarısında Kaşgar Emirliği’ni kurarak Osmanlı Sultanı Abdülaziz ile diplomatik bağ tesis eden lider kimdir?",
    options: ["Yakup Bey", "Hoca Niyaz Hacı", "Alihan Töre", "Sabit Damolla"],
    correctIndex: 0,
    explanation: "Atalık Gazi Yakup Bey (1865–1877), Osmanlı Devleti’nden askerî ve diplomatik destek alarak Kaşgar’da hutbeyi halife adına okutmuştur.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-mcq-18", geography: "dogu_turkistan", territoryId: "dt-hotan", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Doğu Türkistan’ın güney havzasının kalbinde yer alan ve etrafındaki vahaların İpek Yolu duraklarını oluşturduğu büyük çöl hangisidir?",
    options: ["Kızılkum Çölü", "Taklamakan Çölü", "Karakum Çölü", "Nefud Çölü"],
    correctIndex: 1,
    explanation: "Tarım Havzası’nın merkezindeki Taklamakan Çölü’nün çevresinde Kaşgar, Yarkent, Hotan, Aksu ve Kuça vahaları dizilir.",
    sourceName: SRC.tdvHotan.name, sourceUrl: SRC.tdvHotan.url,
  },
  {
    id: "q-dt-mcq-19", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Doğu Türkistan’ı kuzey (Cungarya) ve güney (Tarım Havzası) olmak üzere iki ana coğrafi bölgeye ayıran büyük sıradağ hangisidir?",
    options: ["Pamir Dağları", "Tanrı Dağları (Tiyanşan)", "Kafkas Dağları", "Altay Dağları"],
    correctIndex: 1,
    explanation: "Tanrı Dağları Doğu Türkistan’ın ortasından uzanır; eriyen kar suları güney ve kuzeydeki vaha şehirlerine hayat verir.",
    sourceName: SRC.tdvTurfan.name, sourceUrl: SRC.tdvTurfan.url,
  },
  {
    id: "q-dt-mcq-20", geography: "dogu_turkistan", territoryId: "dt-turfan", topic: "cografya", difficulty: 2, kind: "mcq",
    prompt: "Turfan Havzası’nın iklim ve topoğrafya bakımından en dikkat çekici özelliği nedir?",
    options: ["Deniz seviyesinin altında yer alan aşırı kurak bir çöküntü olması", "Yıl boyu muson yağmurları alması", "Büyük bir tatlı su körfezine açılması", "Tamamen yüksek yayla buzullarıyla kaplı olması"],
    correctIndex: 0,
    explanation: "Turfan’daki Aydıngöl çöküntüsü deniz seviyesinin 150 metreden fazla altındadır; Kariz kanalları bu zorlu coğrafyada tarımı mümkün kılar.",
    sourceName: SRC.tdvTurfan.name, sourceUrl: SRC.tdvTurfan.url,
  },
  {
    id: "q-dt-mcq-21", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 1, kind: "mcq",
    prompt: "Uygur kültüründe her şehrin kendine özgü dört köşe nakış desenini taşıyan geleneksel başlığa ne ad verilir?",
    options: ["Kalpak", "Doppa", "Börk", "Sarıklık"],
    correctIndex: 1,
    explanation: "Doppa (özellikle badem desenli Badam Doppa), Uygur kimliğinin ve estetiğinin kuşaklar boyu taşınan sembolüdür.",
    sourceName: SRC.dhDtReedu.name, sourceUrl: SRC.dhDtReedu.url,
  },
  {
    id: "q-dt-mcq-22", geography: "dogu_turkistan", territoryId: "dt-kuca", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "İpek Yolu’nun kuzey kolunda yer alan ve müzik geleneği ile tarihi mağara sanatıyla tanınan Doğu Türkistan şehri hangisidir?",
    options: ["Kuça", "Aksu", "Turfan", "Gulca"],
    correctIndex: 0,
    explanation: "Tarım Havzası’nın kuzeyindeki Kuça, tarih boyunca İpek Yolu’nun en önemli kültür ve musiki merkezlerinden biri olmuştur.",
    sourceName: SRC.unescoMuqam.name, sourceUrl: SRC.unescoMuqam.url,
  },
  {
    id: "q-dt-mcq-23", geography: "dogu_turkistan", territoryId: "dt-aksu", topic: "cografya", difficulty: 1, kind: "mcq",
    prompt: "Türkçede 'beyaz su' anlamına gelen ve Kaşgar ile Kuça arasında bereketli nehir vahasıyla köprü görevi gören şehir hangisidir?",
    options: ["Hotan", "Aksu", "Turfan", "Yarkent"],
    correctIndex: 1,
    explanation: "Tanrı Dağları’ndan doğan nehirlerin suladığı Aksu, tarımı ve İpek Yolu konumuyla önemli bir vaha şehridir.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-mcq-24", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "hukuk", difficulty: 2, kind: "mcq",
    prompt: "Dijital Hafıza’nın 7 Mayıs 2020 tarihli göç tanıklığı metninde editör neden tanığın kimlik ve konum ayrıntılarını sınırlandırmıştır?",
    options: ["Arşiv belgeleri kaybolduğu için", "Tanığın ve yakınlarının güvenlik ile mahremiyetini korumak için", "Metni kısaltmak için", "Yalnızca hukuki çeviri eksikliği nedeniyle"],
    correctIndex: 1,
    explanation: "İnsan hakları haberciliğinde tanığın ve geride kalan ailesinin güvenliği için kimlik koruması temel etik ilkedir.",
    sourceName: SRC.dhDtTestimony.name, sourceUrl: SRC.dhDtTestimony.url,
  },
  {
    id: "q-dt-mcq-25", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "hukuk", difficulty: 2, kind: "mcq",
    prompt: "Doğu Türkistan’daki kamplara ilişkin sayısal veriler okunurken kaynakların vurguladığı en önemli metodolojik uyarı nedir?",
    options: ["Bölgedeki kapalılık nedeniyle kesin sayıya erişimin zorluğu ve belirsizliğin açıkça belirtilmesi", "Sayıların her hafta resmî olarak açıklandığı", "Yalnızca uydu fotoğraflarının tek başına hukuki hüküm verdiği", "Kampların sadece sınır kapılarında bulunduğu"],
    correctIndex: 0,
    explanation: "Kaynak, kapalı rejim koşullarında kesin veriye erişimin güç olduğunu vurgulayarak tahmini sayıları kesin veri gibi sunmaktan kaçınır.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-mcq-26", geography: "dogu_turkistan", territoryId: "dt-hotan", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "Hotan ve Yarkent tezgâhlarında doğal boyalarla dokunan, canlı dalgalı desenleriyle tanınan geleneksel Uygur ipek kumaşına ne denir?",
    options: ["Etles (Atlas)", "Kadife", "Çuha", "Keçe"],
    correctIndex: 0,
    explanation: "Etles (Atlas) ipeği, bin yılı aşkın süredir Uygur kadınlarının zarafetini ve doğal boya ustalığını yansıtır.",
    sourceName: SRC.tdvHotan.name, sourceUrl: SRC.tdvHotan.url,
  },
  {
    id: "q-dt-mcq-27", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 2, kind: "mcq",
    prompt: "Çin idaresinin 1884’te Doğu Türkistan için kullanmaya başladığı 'Sincan' (Xinjiang) kelimesi kelime anlamıyla ne demektir?",
    options: ["Altın Vaha", "Yeni Toprak / Yeni Sınır", "İpek Kapısı", "Büyük Bozkır"],
    correctIndex: 1,
    explanation: "Çince 'Xinjiang' ifadesi 'Yeni Toprak / Yeni Sınır' anlamına gelir; bölge halkı ve tarih kaynakları kadim adıyla Doğu Türkistan’ı kullanır.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-mcq-28", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "insan", difficulty: 2, kind: "mcq",
    prompt: "Abduweli Ayup’un 2011 sonrası yürüttüğü çalışmalar özellikle hangi toplumsal ihtiyacın korunmasına odaklanmıştır?",
    options: ["Geleneksel tarım sulaması", "Çocukların ana dilleri Uygurca ile eğitim alması", "Spor kulüplerinin kurulması", "Madencilik mevzuatı"],
    correctIndex: 1,
    explanation: "Dilbilimci Ayup, bir milletin hafızasının ancak ana dilin çocuklara aktarılmasıyla yaşayabileceğini savunarak Uygurca okullar açmıştır.",
    sourceName: SRC.dhDtAyup.name, sourceUrl: SRC.dhDtAyup.url,
  },
  {
    id: "q-dt-mcq-29", geography: "dogu_turkistan", territoryId: "dt-gulca", topic: "tarih", difficulty: 3, kind: "mcq",
    prompt: "5 Şubat 1997’de İli Vadisi’ndeki hangi şehirde kültürel ve dinî hak talepleri sonrası sert müdahaleler yaşanmıştır?",
    options: ["Hotan", "Turfan", "Gulca", "Aksu"],
    correctIndex: 2,
    explanation: "5 Şubat 1997 Gulca olayları, Doğu Türkistan’ın yakın hafızasındaki en önemli dönüm noktalarından biridir.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-mcq-30", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "Doğu Türkistan mutfağının misafirperverlik simgesi olan, tandırda pişirilen yuvarlak ekmeği ile havuçlu pirinç yemeği hangileridir?",
    options: ["Lavaş ve Keşkek", "Nan ekmeği ve Polo (Uygur pilavı)", "Bazlama ve Tarhana", "Samsa ve Baklava"],
    correctIndex: 1,
    explanation: "Tandırda pişen 'Nan' ekmeği ve 'Polo' (pilav) ile el açması 'Lagman', Uygur sofrasının kuşakları birleştiren sembolleridir.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-mcq-31", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "boykot", difficulty: 2, kind: "mcq",
    prompt: "Doğu Türkistan bağlamında küresel tedarik zinciri araştırmalarının en sık işaret ettiği etik tüketim riski nedir?",
    options: ["Kargo teslimat sürelerinin uzaması", "Zorla çalıştırma iddialarının pamuk, tekstil ve güneş paneli tedarik zincirlerine karışması", "Ambalaj renk standartları", "Yalnızca lüks turizm harcamaları"],
    correctIndex: 1,
    explanation: "Bağımsız tedarik zinciri raporları, pamuk ve tekstil üretiminde zorla çalıştırma riskine karşı şeffaflık ve bilinçli tüketimi gündeme taşır.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-mcq-32", geography: "dogu_turkistan", territoryId: "dt-yarkent", topic: "kultur", difficulty: 2, kind: "mcq",
    prompt: "Uygur toplumunda evlerde toplanarak sohbet, edebiyat, musiki ve dayanışma kurulan geleneksel meclislere ne ad verilir?",
    options: ["Meşrep", "Divan-ı Hümayun", "Lonca", "Sema"],
    correctIndex: 0,
    explanation: "UNESCO acil koruma listesindeki 'Meşrep' geleneği, Uygur kültüründe toplumsal terbiye, sanat ve komşuluk meclisidir.",
    sourceName: SRC.unescoMuqam.name, sourceUrl: SRC.unescoMuqam.url,
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// 2. YAKLAŞIK SAYISAL TAHMİN SORULARI (24 adet — Bil & Fethet'in Kalbi!)
// ═════════════════════════════════════════════════════════════════════════════
const ESTIMATE_QUESTIONS: EstimateQuestion[] = [
  // --- FİLİSTİN TAHMİN (12) ---
  {
    id: "q-ps-est-01", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 1, kind: "estimate",
    prompt: "Mescid-i Aksa haremi (sur içi kutsal alanın tamamı) kaç dönümlük bir alandır?",
    correctValue: 144, unit: "dönüm", minRange: 20, maxRange: 300, toleranceAbs: 20,
    explanation: "Mescid-i Aksa haremi, Kubbetü’s-Sahra ve Kıble Mescidi dâhil 144 dönümlük (144.000 m²) kutsal alanı kapsar.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-est-02", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 1, kind: "estimate",
    prompt: "Filistin halkının 'Nekbe' (Büyük Felaket) olarak andığı kitlesel yerinden edilme hangi yılda yaşandı?",
    correctValue: 1948, unit: "yılı", minRange: 1900, maxRange: 2000, toleranceAbs: 3,
    explanation: "1948 yılı, yüz binlerce Filistinlinin yurdundan edildiği Nekbe sürecinin başlangıç yılıdır.",
    sourceName: SRC.dhNakba.name, sourceUrl: SRC.dhNakba.url,
  },
  {
    id: "q-ps-est-03", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 1, kind: "estimate",
    prompt: "Doğu Kudüs, Batı Şeria ve Gazze’nin işgal edildiği Haziran Savaşı (Naksa) hangi yılda gerçekleşti?",
    correctValue: 1967, unit: "yılı", minRange: 1940, maxRange: 2010, toleranceAbs: 4,
    explanation: "1967 Haziran Savaşı, Filistinli mülteciliğinin 1948’den sonraki ikinci büyük eşiğidir.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },
  {
    id: "q-ps-est-04", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "Kudüs 1516’dan 1917’ye kadar kesintisiz kaç yıl Osmanlı Devleti idaresinde kalmıştır?",
    correctValue: 401, unit: "yıl", minRange: 100, maxRange: 600, toleranceAbs: 25,
    explanation: "Yavuz Sultan Selim’in 1516’da şehri devralmasından Aralık 1917’ye kadar Kudüs 401 yıl Osmanlı yönetiminde kalmıştır.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-est-05", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "Selahaddin Eyyubi’nin Hıttin Zaferi’nin ardından Kudüs’ü fethettiği yıl hangisidir?",
    correctValue: 1187, unit: "yılı", minRange: 1000, maxRange: 1500, toleranceAbs: 20,
    explanation: "Selahaddin Eyyubi 2 Ekim 1187’de (27 Recep 583) Kudüs’ü fethetmiştir.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-est-06", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "İngiltere’nin yayımladığı Balfour Deklarasyonu hangi yılda ilan edilmiştir?",
    correctValue: 1917, unit: "yılı", minRange: 1880, maxRange: 1960, toleranceAbs: 5,
    explanation: "Balfour Deklarasyonu 2 Kasım 1917 tarihinde yayımlanmıştır.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-est-07", geography: "filistin", territoryId: "ps-gazze", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "Birinci İntifada (Taşlar İntifadası) hangi yılda başlamıştır?",
    correctValue: 1987, unit: "yılı", minRange: 1960, maxRange: 2015, toleranceAbs: 4,
    explanation: "Birinci İntifada Aralık 1987’de Gazze’deki Cebaliye mülteci kampında başlamış ve tüm Filistin’e yayılmıştır.",
    sourceName: SRC.dhNakba.name, sourceUrl: SRC.dhNakba.url,
  },
  {
    id: "q-ps-est-08", geography: "filistin", territoryId: "ps-gazze", topic: "cografya", difficulty: 2, kind: "estimate",
    prompt: "Gazze Şeridi’nin toplam yüzölçümü yaklaşık kaç kilometrekaredir (km²)?",
    correctValue: 365, unit: "km²", minRange: 50, maxRange: 1500, toleranceAbs: 65,
    explanation: "Gazze Şeridi yaklaşık 41 km uzunluğunda ve toplam ~365 km² yüzölçümüne sahip dünyanın en yoğun nüfuslu bölgelerindendir.",
    sourceName: SRC.tdvGazze.name, sourceUrl: SRC.tdvGazze.url,
  },
  {
    id: "q-ps-est-09", geography: "filistin", territoryId: "ps-gazze", topic: "insan", difficulty: 2, kind: "estimate",
    prompt: "Gazeteci Hind Khoudary, genç yazarları destekleyen We Are Not Numbers programına hangi yılda katıldı?",
    correctValue: 2015, unit: "yılı", minRange: 2000, maxRange: 2024, toleranceAbs: 2,
    explanation: "Dijital Hafıza biyografisinde Hind Khoudary’nin programa katılım yılı 2015 olarak verilir.",
    sourceName: SRC.dhPress.name, sourceUrl: SRC.dhPress.url,
  },
  {
    id: "q-ps-est-10", geography: "filistin", territoryId: "ps-akka", topic: "tarih", difficulty: 3, kind: "estimate",
    prompt: "Cezzar Ahmed Paşa’nın Napolyon kuşatmasını durdurduğu Akka Savunması hangi yılda gerçekleşti?",
    correctValue: 1799, unit: "yılı", minRange: 1700, maxRange: 1880, toleranceAbs: 15,
    explanation: "Akka Kuşatması Mart–Mayıs 1799 tarihleri arasında yaşanmış ve Napolyon geri çekilmek zorunda kalmıştır.",
    sourceName: SRC.tdvAkka.name, sourceUrl: SRC.tdvAkka.url,
  },
  {
    id: "q-ps-est-11", geography: "filistin", territoryId: "ps-gazze", topic: "hukuk", difficulty: 2, kind: "estimate",
    prompt: "Gazze Şeridi’ne yönelik kapsamlı kara, deniz ve hava ablukası hangi yılda başladı?",
    correctValue: 2007, unit: "yılı", minRange: 1990, maxRange: 2023, toleranceAbs: 3,
    explanation: "Gazze üzerindeki sıkı abluka Haziran 2007’den itibaren kalıcı hale gelmiştir.",
    sourceName: SRC.unUnrwa.name, sourceUrl: SRC.unUnrwa.url,
  },
  {
    id: "q-ps-est-12", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 3, kind: "estimate",
    prompt: "BM Genel Kurulu’nun Filistin için Taksim Planı’nı (181 sayılı karar) oyladığı yıl hangisidir?",
    correctValue: 1947, unit: "yılı", minRange: 1920, maxRange: 1970, toleranceAbs: 3,
    explanation: "29 Kasım 1947 tarihli 181 sayılı BM kararı 1948 Nekbe sürecinin hemen öncesinde alınmıştır.",
    sourceName: SRC.dhNakba.name, sourceUrl: SRC.dhNakba.url,
  },

  // --- DOĞU TÜRKİSTAN TAHMİN (12) ---
  {
    id: "q-dt-est-01", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 1, kind: "estimate",
    prompt: "Dijital Hafıza zaman tüneline göre ilk Mançu Doğu Türkistan istilası hangi yılda gerçekleşti?",
    correctValue: 1759, unit: "yılı", minRange: 1650, maxRange: 1880, toleranceAbs: 15,
    explanation: "Mançular 1755’te Cungarya’yı aldıktan sonra 1759 yılında Doğu Türkistan’ı istila etmiştir.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-est-02", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 2, kind: "estimate",
    prompt: "Kaşgarlı Mahmud’un anıtsal eseri Divânu Lugâti’t-Türk hangi yılda tamamlanmıştır?",
    correctValue: 1074, unit: "yılı", minRange: 950, maxRange: 1250, toleranceAbs: 25,
    explanation: "Kaşgarlı Mahmud eserini 1072’de yazmaya başlamış ve 1074 yılında tamamlamıştır.",
    sourceName: SRC.tdvDivan.name, sourceUrl: SRC.tdvDivan.url,
  },
  {
    id: "q-dt-est-03", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 2, kind: "estimate",
    prompt: "Yusuf Has Hâcib’in Kaşgar’da sunduğu Kutadgu Bilig eseri hangi yılda tamamlanmıştır?",
    correctValue: 1069, unit: "yılı", minRange: 950, maxRange: 1250, toleranceAbs: 25,
    explanation: "Kutadgu Bilig 1069–1070 yıllarında tamamlanarak Tabgaç Buğra Han’a sunulmuştur.",
    sourceName: SRC.tdvKutadgu.name, sourceUrl: SRC.tdvKutadgu.url,
  },
  {
    id: "q-dt-est-04", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "Kaşgar merkezli Birinci Doğu Türkistan İslam Cumhuriyeti hangi yılda ilan edildi?",
    correctValue: 1933, unit: "yılı", minRange: 1900, maxRange: 1970, toleranceAbs: 5,
    explanation: "12 Kasım 1933’te Kaşgar’da Doğu Türkistan İslam Cumhuriyeti ilan edilmiştir.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-est-05", geography: "dogu_turkistan", territoryId: "dt-gulca", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "Gulca (İli) merkezli İkinci Doğu Türkistan Cumhuriyeti hangi yılda kuruldu?",
    correctValue: 1944, unit: "yılı", minRange: 1910, maxRange: 1980, toleranceAbs: 5,
    explanation: "İkinci Doğu Türkistan Cumhuriyeti 12 Kasım 1944’te Gulca’da ilan edilmiştir.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-est-06", geography: "dogu_turkistan", territoryId: "dt-yarkent", topic: "tarih", difficulty: 3, kind: "estimate",
    prompt: "Yarkent merkezli Saidiye Hanlığı hangi yılda kurulmuştur?",
    correctValue: 1514, unit: "yılı", minRange: 1400, maxRange: 1650, toleranceAbs: 25,
    explanation: "Sultan Said Han 1514 yılında Yarkent merkezli Saidiye Hanlığı’nı kurmuştur.",
    sourceName: SRC.tdvYarkent.name, sourceUrl: SRC.tdvYarkent.url,
  },
  {
    id: "q-dt-est-07", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 3, kind: "estimate",
    prompt: "Kaşgar’ın simgesi İydgah Camii’nin bugünkü temel yapısı hangi yılda inşa edilmiştir?",
    correctValue: 1442, unit: "yılı", minRange: 1300, maxRange: 1650, toleranceAbs: 35,
    explanation: "İydgah Camii 1442 yılında Şakiz Mirza döneminde inşa edilmiş ve sonraki yüzyıllarda genişletilmiştir.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-est-08", geography: "dogu_turkistan", territoryId: "dt-gulca", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "İli bölgesindeki Gulca Olayları (5 Şubat) hangi yılda gerçekleşmiştir?",
    correctValue: 1997, unit: "yılı", minRange: 1975, maxRange: 2020, toleranceAbs: 4,
    explanation: "Gulca Olayları 5 Şubat 1997 tarihinde yaşanmıştır.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-est-09", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "tarih", difficulty: 2, kind: "estimate",
    prompt: "Urumçi Olayları (5 Temmuz) hangi yılda yaşanmıştır?",
    correctValue: 2009, unit: "yılı", minRange: 1990, maxRange: 2022, toleranceAbs: 3,
    explanation: "5 Temmuz 2009 Urumçi olayları Doğu Türkistan’ın yakın tarihinde kritik bir eşiktir.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-est-10", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "insan", difficulty: 2, kind: "estimate",
    prompt: "Dilbilimci Abduweli Ayup’un yüksek lisansını tamamlayıp Uygurca okul açmaya başladığı yıl hangisidir?",
    correctValue: 2011, unit: "yılı", minRange: 1995, maxRange: 2023, toleranceAbs: 3,
    explanation: "Biyografisine göre Abduweli Ayup 2011 yılında dilbilim yüksek lisansını tamamlayıp Uygurca eğitim okulları açmıştır.",
    sourceName: SRC.dhDtAyup.name, sourceUrl: SRC.dhDtAyup.url,
  },
  {
    id: "q-dt-est-11", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 3, kind: "estimate",
    prompt: "Yakup Bey’in Kaşgar Emirliği’ni kurduğu yıl hangisidir?",
    correctValue: 1865, unit: "yılı", minRange: 1800, maxRange: 1920, toleranceAbs: 12,
    explanation: "Yakup Bey 1865’te Kaşgar’da yönetimi kurmuş ve 1877’ye kadar hüküm sürmüştür.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-est-12", geography: "dogu_turkistan", territoryId: "dt-turfan", topic: "cografya", difficulty: 2, kind: "estimate",
    prompt: "Doğu Türkistan’ın toplam yüzölçümü yaklaşık kaç milyon km²’dir? (100 bin km² cinsinden: örn. 16 = 1.6 milyon km²)",
    correctValue: 16, unit: "× 100 bin km²", minRange: 3, maxRange: 40, toleranceAbs: 3,
    explanation: "Doğu Türkistan yaklaşık 1,66 milyon km² yüzölçümüyle Türkiye’nin iki katından daha büyük bir coğrafyadır.",
    sourceName: SRC.tdvTurfan.name, sourceUrl: SRC.tdvTurfan.url,
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// 3. KRONOLOJİ SIRALAMA SORULARI (14 adet — 7 Filistin + 7 Doğu Türkistan)
// ═════════════════════════════════════════════════════════════════════════════
const CHRONOLOGY_QUESTIONS: ChronologyQuestion[] = [
  {
    id: "q-ps-chr-01", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 1, kind: "chronology",
    prompt: "Filistin tarihindeki bu üç büyük eşiği eskiden yeniye doğru sırala:",
    items: [
      { id: "c1", label: "Balfour Deklarasyonu", year: 1917 },
      { id: "c2", label: "Nekbe (Büyük Felaket)", year: 1948 },
      { id: "c3", label: "Haziran Savaşı (Naksa)", year: 1967 },
    ],
    explanation: "Sıralama: 1917 Balfour Deklarasyonu → 1948 Nekbe → 1967 Naksa.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },
  {
    id: "q-ps-chr-02", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "chronology",
    prompt: "Kudüs tarihindeki bu üç dönemi eskiden yeniye doğru sırala:",
    items: [
      { id: "c1", label: "Hz. Ömer’in Kudüs’ü teslim alması", year: 638 },
      { id: "c2", label: "Selahaddin Eyyubi’nin Kudüs’ü fethi", year: 1187 },
      { id: "c3", label: "Osmanlı idaresinin başlaması (Mercidabık)", year: 1516 },
    ],
    explanation: "Kudüs: 638 Hz. Ömer → 1187 Selahaddin Eyyubi → 1516 Osmanlı dönemi.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-chr-03", geography: "filistin", territoryId: "ps-gazze", topic: "tarih", difficulty: 2, kind: "chronology",
    prompt: "Yakın dönem Filistin hafızasındaki bu üç olayı kronolojik sıraya diz:",
    items: [
      { id: "c1", label: "Birinci İntifada’nın başlaması", year: 1987 },
      { id: "c2", label: "Gazze ablukasının başlaması", year: 2007 },
      { id: "c3", label: "Hind Khoudary’nin We Are Not Numbers’a katılımı", year: 2015 },
    ],
    explanation: "Kronoloji: 1987 Birinci İntifada → 2007 Gazze ablukası → 2015 We Are Not Numbers.",
    sourceName: SRC.dhPress.name, sourceUrl: SRC.dhPress.url,
  },
  {
    id: "q-ps-chr-04", geography: "filistin", territoryId: "ps-akka", topic: "tarih", difficulty: 3, kind: "chronology",
    prompt: "Osmanlı dönemi Filistin olaylarını eskiden yeniye sırala:",
    items: [
      { id: "c1", label: "Kanuni’nin Kudüs surlarını inşa ettirmesi", year: 1537 },
      { id: "c2", label: "Cezzar Ahmed Paşa’nın Akka savunması", year: 1799 },
      { id: "c3", label: "Osmanlı idaresinin Kudüs’te sona ermesi", year: 1917 },
    ],
    explanation: "1537 Kudüs surları → 1799 Akka savunması → 1917 Osmanlı döneminin sonu.",
    sourceName: SRC.tdvAkka.name, sourceUrl: SRC.tdvAkka.url,
  },
  {
    id: "q-ps-chr-05", geography: "filistin", territoryId: "ps-cenin", topic: "hukuk", difficulty: 2, kind: "chronology",
    prompt: "Uluslararası hukuk ve mültecilik tarihindeki bu adımları sıraya diz:",
    items: [
      { id: "c1", label: "BM 181 sayılı Taksim Planı kararı", year: 1947 },
      { id: "c2", label: "UNRWA’nın kuruluşu", year: 1949 },
      { id: "c3", label: "Cenin mülteci kampının kurulması", year: 1953 },
    ],
    explanation: "1947 BM 181 Kararı → 1949 UNRWA → 1953 Cenin kampı.",
    sourceName: SRC.unUnrwa.name, sourceUrl: SRC.unUnrwa.url,
  },
  {
    id: "q-ps-chr-06", geography: "filistin", territoryId: "ps-hayfa", topic: "kultur", difficulty: 3, kind: "chronology",
    prompt: "Filistin kültür ve edebiyatındaki bu üç olayı eskiden yeniye sırala:",
    items: [
      { id: "c1", label: "Gassan Kanafani’nin 'Hayfa’ya Dönüş' eseri", year: 1969 },
      { id: "c2", label: "İkinci İntifada’nın başlaması", year: 2000 },
      { id: "c3", label: "Tatriz sanatının UNESCO tescili", year: 2021 },
    ],
    explanation: "1969 Hayfa’ya Dönüş → 2000 İkinci İntifada → 2021 Tatriz UNESCO tescili.",
    sourceName: SRC.unescoTatriz.name, sourceUrl: SRC.unescoTatriz.url,
  },
  {
    id: "q-ps-chr-07", geography: "filistin", territoryId: "ps-gazze", topic: "tarih", difficulty: 2, kind: "chronology",
    prompt: "Filistin coğrafyasındaki bu üç tarihsel vakayı eskiden yeniye sırala:",
    items: [
      { id: "c1", label: "İmam Şâfiî’nin Gazze’de doğumu", year: 767 },
      { id: "c2", label: "Haseki Sultan İmareti’nin Kudüs’te açılması", year: 1552 },
      { id: "c3", label: "Oslo İlkeleri’nin imzalanması", year: 1993 },
    ],
    explanation: "767 İmam Şâfiî → 1552 Haseki Sultan İmareti → 1993 Oslo.",
    sourceName: SRC.tdvGazze.name, sourceUrl: SRC.tdvGazze.url,
  },

  // --- DOĞU TÜRKİSTAN KRONOLOJİ (7) ---
  {
    id: "q-dt-chr-01", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 1, kind: "chronology",
    prompt: "Doğu Türkistan tarihindeki bu üç önemli yılı eskiden yeniye sırala:",
    items: [
      { id: "c1", label: "Mançuların Cungarya’yı ele geçirmesi", year: 1755 },
      { id: "c2", label: "İlk Mançu Doğu Türkistan istilası", year: 1759 },
      { id: "c3", label: "Kaşgar’da 1. Doğu Türkistan Cumhuriyeti", year: 1933 },
    ],
    explanation: "1755 Cungarya → 1759 İlk Mançu istilası → 1933 Kaşgar Cumhuriyeti.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-chr-02", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 2, kind: "chronology",
    prompt: "Türk-İslam medeniyetinin Doğu Türkistan’daki bu üç zirvesini eskiden yeniye sırala:",
    items: [
      { id: "c1", label: "Yusuf Has Hâcib’in Kutadgu Bilig’i sunması", year: 1069 },
      { id: "c2", label: "Kaşgarlı Mahmud’un Divânu Lugâti’t-Türk’ü bitirmesi", year: 1074 },
      { id: "c3", label: "Kaşgar İydgah Camii’nin inşa edilmesi", year: 1442 },
    ],
    explanation: "1069 Kutadgu Bilig → 1074 Divânu Lugâti’t-Türk → 1442 İydgah Camii.",
    sourceName: SRC.tdvDivan.name, sourceUrl: SRC.tdvDivan.url,
  },
  {
    id: "q-dt-chr-03", geography: "dogu_turkistan", territoryId: "dt-gulca", topic: "tarih", difficulty: 2, kind: "chronology",
    prompt: "20. yüzyıl Doğu Türkistan tarihindeki bu üç olayı eskiden yeniye sırala:",
    items: [
      { id: "c1", label: "1. Doğu Türkistan Cumhuriyeti (Kaşgar)", year: 1933 },
      { id: "c2", label: "2. Doğu Türkistan Cumhuriyeti (Gulca)", year: 1944 },
      { id: "c3", label: "Gulca Olayları (5 Şubat)", year: 1997 },
    ],
    explanation: "1933 Kaşgar → 1944 Gulca Cumhuriyeti → 1997 Gulca Olayları.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-chr-04", geography: "dogu_turkistan", territoryId: "dt-yarkent", topic: "tarih", difficulty: 3, kind: "chronology",
    prompt: "16–19. yüzyıl Doğu Türkistan dönüm noktalarını sıraya diz:",
    items: [
      { id: "c1", label: "Yarkent merkezli Saidiye Hanlığı’nın kuruluşu", year: 1514 },
      { id: "c2", label: "Yakup Bey’in Kaşgar Emirliği’ni kurması", year: 1865 },
      { id: "c3", label: "Bölgeye resmen 'Sincan' adının verilmesi", year: 1884 },
    ],
    explanation: "1514 Saidiye Hanlığı → 1865 Yakup Bey → 1884 Sincan adlandırması.",
    sourceName: SRC.tdvYarkent.name, sourceUrl: SRC.tdvYarkent.url,
  },
  {
    id: "q-dt-chr-05", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "insan", difficulty: 2, kind: "chronology",
    prompt: "Yakın dönem Doğu Türkistan olay ve tanıklıklarını sıraya diz:",
    items: [
      { id: "c1", label: "5 Temmuz Urumçi Olayları", year: 2009 },
      { id: "c2", label: "Abduweli Ayup’un Uygurca okul çalışmaları", year: 2011 },
      { id: "c3", label: "Dijital Hafıza göç tanıklığı söyleşisi", year: 2020 },
    ],
    explanation: "2009 Urumçi → 2011 Abduweli Ayup’un okulları → 2020 göç tanıklığı.",
    sourceName: SRC.dhDtAyup.name, sourceUrl: SRC.dhDtAyup.url,
  },
  {
    id: "q-dt-chr-06", geography: "dogu_turkistan", territoryId: "dt-yarkent", topic: "kultur", difficulty: 3, kind: "chronology",
    prompt: "Uygur medeniyet ve sanat tarihindeki bu üç adımı eskiden yeniye sırala:",
    items: [
      { id: "c1", label: "Satuk Buğra Han’ın İslamiyet’i kabulü (10. yy)", year: 932 },
      { id: "c2", label: "Yarkent’te On İki Makam’ın derlenmesi (16. yy)", year: 1540 },
      { id: "c3", label: "Uygur On İki Makam’ın UNESCO tescili", year: 2005 },
    ],
    explanation: "10. yy Satuk Buğra Han → 16. yy Yarkent On İki Makam → 2005 UNESCO tescili.",
    sourceName: SRC.unescoMuqam.name, sourceUrl: SRC.unescoMuqam.url,
  },
  {
    id: "q-dt-chr-07", geography: "dogu_turkistan", territoryId: "dt-turfan", topic: "tarih", difficulty: 2, kind: "chronology",
    prompt: "Doğu Türkistan’ın tarihsel süreçlerini eskiden yeniye sırala:",
    items: [
      { id: "c1", label: "İlk Mançu istilası", year: 1759 },
      { id: "c2", label: "İkinci Doğu Türkistan Cumhuriyeti", year: 1944 },
      { id: "c3", label: "5 Temmuz Urumçi Olayları", year: 2009 },
    ],
    explanation: "1759 Mançu istilası → 1944 İkinci Cumhuriyet → 2009 Urumçi.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
];

// ═════════════════════════════════════════════════════════════════════════════
// 4. KAYNAK DEDEKTİFİ / FACT-CHECK SORULARI (24 adet — 12 Filistin + 12 Doğu Türkistan)
// ═════════════════════════════════════════════════════════════════════════════
const FACT_CHECK_QUESTIONS: FactCheckQuestion[] = [
  // --- FİLİSTİN FACT-CHECK (12) ---
  {
    id: "q-ps-fc-01", geography: "filistin", territoryId: "ps-kudus", topic: "kultur", difficulty: 1, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Altın kubbeli Kubbetü’s-Sahra tek başına Mescid-i Aksa’nın tamamıdır; diğer yapılar Mescid-i Aksa dışındadır.",
    verdict: "false",
    explanation: "YANLIŞ: Mescid-i Aksa yalnızca tek bir bina değil, Kubbetü’s-Sahra ve Kıble Mescidi dâhil 144 dönümlük sur içi haremin tamamıdır.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-fc-02", geography: "filistin", territoryId: "ps-kudus", topic: "hukuk", difficulty: 1, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "İdari tutuklulukta gözaltına alınan kişi ve avukatı, dosyadaki gizli gerekçelere erişemeyebilir.",
    verdict: "true",
    explanation: "DOĞRU: Dijital Hafıza’nın İdari Tutukluluk maddesi, gizli dosyalar nedeniyle kişinin ve avukatının dosyaya erişemediğini açıkça aktarır.",
    sourceName: SRC.dhDetention.name, sourceUrl: SRC.dhDetention.url,
  },
  {
    id: "q-ps-fc-03", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Kudüs’ün bugün hâlâ ayakta olan Eski Şehir surları Kanuni Sultan Süleyman döneminde yaptırılmıştır.",
    verdict: "true",
    explanation: "DOĞRU: Bugünkü Kudüs surları 1537–1541 yıllarında Kanuni Sultan Süleyman’ın emriyle inşa edilmiştir.",
    sourceName: SRC.tdvKudus.name, sourceUrl: SRC.tdvKudus.url,
  },
  {
    id: "q-ps-fc-04", geography: "filistin", territoryId: "ps-gazze", topic: "insan", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Sosyal medyada kaynağı ve tarihi belirtilmeden dolaşan anlık kayıp sayıları doğrudan kesin resmî veri olarak paylaşılmalıdır.",
    verdict: "false",
    explanation: "YANLIŞ: Etik habercilikte her sayının tarihi, ilk kaynağı ve yöntemi teyit edilmeden paylaşım yapılmaz.",
    sourceName: SRC.dhPress.name, sourceUrl: SRC.dhPress.url,
  },
  {
    id: "q-ps-fc-05", geography: "filistin", territoryId: "ps-kudus", topic: "hukuk", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "4. Cenevre Sözleşmesi, işgal altındaki topraklara işgalci devletin kendi sivil nüfusunu nakletmesini yasaklar.",
    verdict: "true",
    explanation: "DOĞRU: 1949 tarihli 4. Cenevre Sözleşmesi’nin 49. maddesi bu yasağı açıkça düzenler.",
    sourceName: SRC.icrcGeneva.name, sourceUrl: SRC.icrcGeneva.url,
  },
  {
    id: "q-ps-fc-06", geography: "filistin", territoryId: "ps-yafa", topic: "tarih", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "1948 öncesinde Filistin toprakları tarımı, basını ve şehir yaşamı olmayan boş bir çöldü.",
    verdict: "false",
    explanation: "YANLIŞ: Yafa, Hayfa, Kudüs, Nablus ve Akka; 1948 öncesinde portakal ihracatı, matbaaları, okulları ve çarşılarıyla canlı şehirlerdi.",
    sourceName: SRC.dhNakba.name, sourceUrl: SRC.dhNakba.url,
  },
  {
    id: "q-ps-fc-07", geography: "filistin", territoryId: "ps-gazze", topic: "kultur", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "İmam Şâfiî 767 yılında Gazze’de dünyaya gelmiştir.",
    verdict: "true",
    explanation: "DOĞRU: TDV İslam Ansiklopedisi’ne göre İmam Şâfiî hicrî 150 (767) yılında Gazze’de doğmuştur.",
    sourceName: SRC.tdvGazze.name, sourceUrl: SRC.tdvGazze.url,
  },
  {
    id: "q-ps-fc-08", geography: "filistin", territoryId: "ps-beytullahim", topic: "kultur", difficulty: 1, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Geleneksel Filistin nakış sanatı Tatriz, 2021 yılında UNESCO Somut Olmayan Kültürel Miras listesine kaydedilmiştir.",
    verdict: "true",
    explanation: "DOĞRU: Tatriz sanatı 2021’de UNESCO tarafından insanlığın somut olmayan kültürel mirası olarak tescil edilmiştir.",
    sourceName: SRC.unescoTatriz.name, sourceUrl: SRC.unescoTatriz.url,
  },
  {
    id: "q-ps-fc-09", geography: "filistin", territoryId: "ps-kudus", topic: "tarih", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "1948’de yerinden edilen Filistinli mültecilerin tamamı kısa süre içinde kendi evlerine geri dönebilmiştir.",
    verdict: "false",
    explanation: "YANLIŞ: Kaynaklar, 1948 ve 1967’de evlerini terk eden sivillerin geri dönüşlerinin engellendiğini aktarır.",
    sourceName: SRC.dhRefugees.name, sourceUrl: SRC.dhRefugees.url,
  },
  {
    id: "q-ps-fc-10", geography: "filistin", territoryId: "ps-gazze", topic: "boykot", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Bir ürünün ambalajında Türkçe yazı bulunması, o markanın sermaye bağları açısından kesinlikle boykot dışı olduğunu garanti eder.",
    verdict: "false",
    explanation: "YANLIŞ: Küresel şirketler yerel tesislerde Türkçe ambalajla üretim yapabilir; kontrol marka ve ana şirket üzerinden yapılır.",
    sourceName: SRC.boykot.name, sourceUrl: SRC.boykot.url,
  },
  {
    id: "q-ps-fc-11", geography: "filistin", territoryId: "ps-gazze", topic: "hukuk", difficulty: 3, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Kuşatma ve kesinti koşullarında enkaz altında kalan sivillerin bugünkü kesin tam sayısı bağımsız olarak doğrulanabilmiştir.",
    verdict: "unverified",
    explanation: "KESİN VERİ YOK / BELİRSİZ: Saha erişim ve iletişim kısıtları nedeniyle kayıp/enkaz altındaki kesin rakamlar bağımsız olarak teyit edilememektedir.",
    sourceName: SRC.dhPress.name, sourceUrl: SRC.dhPress.url,
  },
  {
    id: "q-ps-fc-12", geography: "filistin", territoryId: "ps-akka", topic: "tarih", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Napolyon 1799’da Akka Kalesi’ni ele geçirip Şam’a kadar ilerlemiştir.",
    verdict: "false",
    explanation: "YANLIŞ: Cezzar Ahmed Paşa komutasındaki Osmanlı garnizonu Napolyon’u Akka surları önünde durdurmuş, Napolyon Mısır’a geri çekilmiştir.",
    sourceName: SRC.tdvAkka.name, sourceUrl: SRC.tdvAkka.url,
  },

  // --- DOĞU TÜRKİSTAN FACT-CHECK (12) ---
  {
    id: "q-dt-fc-01", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "hukuk", difficulty: 1, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Doğu Türkistan’daki kapalı kamplarda tutulan kişilerin bugün itibarıyla kesin ve tartışmasız resmî sayısı bilinmektedir.",
    verdict: "unverified",
    explanation: "KESİN VERİ YOK / BELİRSİZ: Bölgedeki ağır kapalılık ve bağımsız gözlem engeli nedeniyle kesin rakama erişim mümkün değildir; yalnızca tahmini aralıklar vardır.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-fc-02", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "kultur", difficulty: 1, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Türk dilinin ilk sözlüğü Divânu Lugâti’t-Türk’ün yazarı Kaşgarlı Mahmud Doğu Türkistan medeniyet havzasındandır.",
    verdict: "true",
    explanation: "DOĞRU: Kaşgarlı Mahmud Karahanlı kültür çevresinden yetişmiş ve Türk dili tarihinin en temel eserini kaleme almıştır.",
    sourceName: SRC.tdvDivan.name, sourceUrl: SRC.tdvDivan.url,
  },
  {
    id: "q-dt-fc-03", geography: "dogu_turkistan", territoryId: "dt-turfan", topic: "kultur", difficulty: 1, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Turfan’daki Kariz su kanalları tamamen yer üstünden geçen açık beton kanallardır.",
    verdict: "false",
    explanation: "YANLIŞ: Kariz sistemi, çöl sıcağında buharlaşmayı önlemek için yerin altından kazılan tüneller ve dikey kuyulardan oluşur.",
    sourceName: SRC.tdvTurfan.name, sourceUrl: SRC.tdvTurfan.url,
  },
  {
    id: "q-dt-fc-04", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "hukuk", difficulty: 1, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Dijital Hafıza’ya göre 'Yeniden Eğitim' politikaları yalnızca mesleki kurs değil, dinî inanç ve kimlik özgürlüğü üzerinde baskı içerir.",
    verdict: "true",
    explanation: "DOĞRU: Kaynak, Uygurların inançlarıyla bağdaşmayan uygulamalara zorlanmasını açıkça inanç özgürlüğü bağlamında değerlendirir.",
    sourceName: SRC.dhDtReedu.name, sourceUrl: SRC.dhDtReedu.url,
  },
  {
    id: "q-dt-fc-05", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Mançuların ilk Doğu Türkistan istilası 1759 yılında gerçekleşmiştir.",
    verdict: "true",
    explanation: "DOĞRU: Mançular 1755’te Cungarya’yı ele geçirdikten sonra 1759’da Doğu Türkistan’ı istila etmiştir.",
    sourceName: SRC.dhDt1759.name, sourceUrl: SRC.dhDt1759.url,
  },
  {
    id: "q-dt-fc-06", geography: "dogu_turkistan", territoryId: "dt-yarkent", topic: "kultur", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Uygur On İki Makam müzik geleneği UNESCO Somut Olmayan Kültürel Miras listesinde yer alır.",
    verdict: "true",
    explanation: "DOĞRU: On İki Makam 2005/2008 sürecinde UNESCO tarafından insanlığın sözlü ve somut olmayan mirası olarak tescil edilmiştir.",
    sourceName: SRC.unescoMuqam.name, sourceUrl: SRC.unescoMuqam.url,
  },
  {
    id: "q-dt-fc-07", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "insan", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Tek bir kişinin göç söyleşisi, Doğu Türkistan’daki tüm ailelerin birebir aynı hayatı yaşadığı şeklinde genellenmelidir.",
    verdict: "false",
    explanation: "YANLIŞ: Dijital Hafıza özellikle kişisel tanıklığın bütün bir topluluk adına genellenmeden, kendi bağlamında okunması gerektiğini belirtir.",
    sourceName: SRC.dhDtTestimony.name, sourceUrl: SRC.dhDtTestimony.url,
  },
  {
    id: "q-dt-fc-08", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "insan", difficulty: 1, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Abduweli Ayup, Uygurca dil eğitiminin gelecek kuşaklara aktarılması için okullar açan bir dilbilimcidir.",
    verdict: "true",
    explanation: "DOĞRU: Ayup, dilbilim uzmanlığıyla Uygurca çocuk okulları açarak ana dilin korunması için çalışmıştır.",
    sourceName: SRC.dhDtAyup.name, sourceUrl: SRC.dhDtAyup.url,
  },
  {
    id: "q-dt-fc-09", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "cografya", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Urumçi, Büyük Okyanus’a açılan geniş bir deniz limanı şehridir.",
    verdict: "false",
    explanation: "YANLIŞ: Urumçi, dünyada herhangi bir açık denize en uzak büyük kara şehri olarak bilinir.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
  {
    id: "q-dt-fc-10", geography: "dogu_turkistan", territoryId: "dt-hotan", topic: "kultur", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Hotan şehri tarih boyunca İpek Yolu’nda yeşim taşı ve el dokuması ipekleriyle tanınmıştır.",
    verdict: "true",
    explanation: "DOĞRU: Taklamakan güneyindeki Hotan, yeşim taşı ve etles ipeği dokumacılığının en kadim merkezlerindendir.",
    sourceName: SRC.tdvHotan.name, sourceUrl: SRC.tdvHotan.url,
  },
  {
    id: "q-dt-fc-11", geography: "dogu_turkistan", territoryId: "dt-kasgar", topic: "tarih", difficulty: 2, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Doğu Türkistan’da 20. yüzyılda hiç bağımsız cumhuriyet ilanı yaşanmamıştır.",
    verdict: "false",
    explanation: "YANLIŞ: 1933’te Kaşgar merkezli Birinci ve 1944’te Gulca merkezli İkinci Doğu Türkistan Cumhuriyeti ilan edilmiştir.",
    sourceName: SRC.tdvKasgar.name, sourceUrl: SRC.tdvKasgar.url,
  },
  {
    id: "q-dt-fc-12", geography: "dogu_turkistan", territoryId: "dt-urumci", topic: "hukuk", difficulty: 3, kind: "fact_check",
    prompt: "Aşağıdaki ifadeyi birincil kaynaklara göre değerlendir:",
    statement: "Bölgedeki tüm gözaltı merkezlerinin anlık güncel doluluk oranları bağımsız uluslararası gözlemcilerce her ay yerinde denetlenmektedir.",
    verdict: "unverified",
    explanation: "KESİN VERİ YOK / DOĞRULANAMIYOR: Bağımsız gözlemcilerin serbest erişimi bulunmadığından anlık doluluk oranları doğrulanamamaktadır.",
    sourceName: SRC.dhDtCamps.name, sourceUrl: SRC.dhDtCamps.url,
  },
];

export const VICDAN_QUESTION_BANK: VicdanQuestion[] = [
  ...MCQ_QUESTIONS,
  ...ESTIMATE_QUESTIONS,
  ...CHRONOLOGY_QUESTIONS,
  ...FACT_CHECK_QUESTIONS,
];

export const VICDAN_MCQ_BANK: McqQuestion[] = MCQ_QUESTIONS;
export const VICDAN_ESTIMATE_BANK: EstimateQuestion[] = ESTIMATE_QUESTIONS;
export const VICDAN_CHRONOLOGY_BANK: ChronologyQuestion[] = CHRONOLOGY_QUESTIONS;
export const VICDAN_FACT_CHECK_BANK: FactCheckQuestion[] = FACT_CHECK_QUESTIONS;

/**
 * Yaklaşık Tahmin sorusu için yakınlık puanı hesaplar (0..250 puan).
 * Bil & Fethet tarzı: Tam isabet = 250, yakın tahmin = mesafeye göre kademeli puan.
 */
export function scoreEstimateAnswer(
  guess: number,
  q: Pick<EstimateQuestion, "correctValue" | "minRange" | "maxRange" | "toleranceAbs">,
  remainingMs = 0,
): { points: number; diff: number; isClose: boolean; exact: boolean } {
  const diff = Math.abs(Math.round(guess) - q.correctValue);
  const exact = diff === 0;
  const isClose = diff <= q.toleranceAbs;
  const span = Math.max(1, q.maxRange - q.minRange);
  const normalizedError = Math.min(1, diff / (span * 0.45));
  const base = Math.round((1 - normalizedError) * 200);
  const exactBonus = exact ? 50 : isClose ? 25 : 0;
  const speedBonus = base > 40 ? Math.round((Math.max(0, remainingMs) / 12000) * 20) : 0;
  return {
    points: Math.max(0, Math.min(250, base + exactBonus + speedBonus)),
    diff,
    isClose,
    exact,
  };
}
