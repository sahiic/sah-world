import type { Geography } from "@/lib/awareness";

export type MemoryTheme = "all" | "filistin" | "dogu_turkistan";

export type MemoryPairItem = {
  key: string;
  geography: Geography;
  themeLabel: string;
  a: string;
  b: string;
  fact: string;
};

/**
 * 48 özgün, kaynaklı ve eğitici hafıza çifti (24 Filistin + 24 Doğu Türkistan).
 * Her turda AdaptiveDeckEngine ile daha önce oynanmamış 6 çift çekilir.
 */
export const MEMORY_PAIR_BANK: MemoryPairItem[] = [
  // ═══ FİLİSTİN — TARİH & HUKUK (12) ═══
  { key: "ps-nekbe", geography: "filistin", themeLabel: "Tarih", a: "1948", b: "Nekbe (Büyük Felaket)", fact: "1948 Nekbesi’nde yüz binlerce Filistinli evlerinden ayrılmak zorunda bırakıldı." },
  { key: "ps-naksa", geography: "filistin", themeLabel: "Tarih", a: "1967", b: "Haziran Savaşı (Naksa)", fact: "1967’de Doğu Kudüs, Batı Şeria ve Gazze askeri işgal altına girdi." },
  { key: "ps-balfour", geography: "filistin", themeLabel: "Tarih", a: "1917", b: "Balfour Deklarasyonu", fact: "İngiltere’nin 1917 tarihli mektubu Filistin’in kaderinde kritik bir kırılma yarattı." },
  { key: "ps-osmanli", geography: "filistin", themeLabel: "Tarih", a: "1516", b: "Osmanlı Kudüs Dönemi", fact: "Kudüs 1516’dan 1917’ye kadar 401 yıl Osmanlı idaresinde barış içinde yaşadı." },
  { key: "ps-selahaddin", geography: "filistin", themeLabel: "Tarih", a: "1187", b: "Hıttin & Kudüs’ün Fethi", fact: "Selahaddin Eyyubi 1187’de Kudüs’ü fethettiğinde şehrin tüm sakinlerine can güvenliği tanıdı." },
  { key: "ps-intifada1", geography: "filistin", themeLabel: "Tarih", a: "1987", b: "Birinci İntifada", fact: "1987’de başlayan Birinci İntifada, sivil itaatsizlik ve boykotu da kapsayan kitlesel bir uyanıştı." },
  { key: "ps-bm181", geography: "filistin", themeLabel: "Hukuk", a: "BM 181 Kararı", b: "1947 Taksim Planı", fact: "BM Genel Kurulu’nun 1947 tarihli 181 sayılı kararı Filistin topraklarının bölünmesini öngördü." },
  { key: "ps-idari", geography: "filistin", themeLabel: "Hukuk", a: "İdari Tutukluluk", b: "Suçlama Olmadan Gözaltı", fact: "Gizli dosya gerekçesiyle yargılama yapılmadan uzatılabilen gözaltı uygulamasıdır." },
  { key: "ps-abluka", geography: "filistin", themeLabel: "Hukuk", a: "2007", b: "Gazze Ablukası Başlangıcı", fact: "Gazze Şeridi 2007’den bu yana kara, deniz ve havadan ağır kısıtlamalar altında." },
  { key: "ps-unrwa", geography: "filistin", themeLabel: "Hukuk", a: "UNRWA", b: "Filistinli Mülteciler Ajansı", fact: "1949’da BM tarafından Filistinli mültecilerin eğitim ve sağlık desteği için kuruldu." },
  { key: "ps-cenevre4", geography: "filistin", themeLabel: "Hukuk", a: "4. Cenevre Sözleşmesi", b: "İşgal Altında Sivil Koruma", fact: "Uluslararası insancıl hukuk, işgal altındaki topraklara sivil yerleşimci taşınmasını yasaklar." },
  { key: "ps-wann", geography: "filistin", themeLabel: "Basın", a: "Hind Khoudary", b: "We Are Not Numbers (2015)", fact: "Genç Filistinli yazarların kendi hikâyelerini dünyaya duyurmasını destekleyen girişimdir." },

  // ═══ FİLİSTİN — ŞEHİRLER, KÜLTÜR & EDEBİYAT (12) ═══
  { key: "ps-kudus", geography: "filistin", themeLabel: "Şehir", a: "Kudüs", b: "Mescid-i Aksa (144 Dönüm)", fact: "Mescid-i Aksa haremi sur içindeki 144 dönümlük kutsal alanın tamamını ifade eder." },
  { key: "ps-sumud", geography: "filistin", themeLabel: "Kültür", a: "Zeytin Ağacı", b: "Sumud (Sabır ve Sebat)", fact: "Yüzyıllık zeytin ağaçları Filistin halkının toprağa kök salma ve sebat simgesidir." },
  { key: "ps-anahtar", geography: "filistin", themeLabel: "Kültür", a: "Demir Anahtar", b: "Geri Dönüş Hafızası", fact: "1948’de evlerini terk eden ailelerin kuşaktan kuşağa sakladığı ev anahtarları umudu simgeler." },
  { key: "ps-yafa", geography: "filistin", themeLabel: "Şehir", a: "Yafa", b: "Dünyaca Ünlü Portakal", fact: "Yafa portakalı, 19. yüzyıldan itibaren Filistinli çiftçilerin emeğiyle dünyaya yayıldı." },
  { key: "ps-nablus", geography: "filistin", themeLabel: "Şehir", a: "Nablus", b: "Zeytinyağlı Sabun & Künefe", fact: "Nablus, yüzlerce yıllık geleneksel zeytinyağlı sabun atölyeleriyle bilinir." },
  { key: "ps-akka", geography: "filistin", themeLabel: "Şehir", a: "Akka", b: "Cezzar Ahmed Paşa Surları", fact: "Akka surları 1799’da Napolyon kuşatmasına karşı tarihî bir savunmaya sahne oldu." },
  { key: "ps-elhalil", geography: "filistin", themeLabel: "Şehir", a: "El-Halil", b: "Hz. İbrahim Camii", fact: "El-Halil, kadim çarşısı, el yapımı cam sanatı ve Hz. İbrahim Camii ile tanınır." },
  { key: "ps-hayfa", geography: "filistin", themeLabel: "Edebiyat", a: "Gassan Kanafani", b: "Hayfa’ya Dönüş Romanı", fact: "Filistin edebiyatının öncüsü Kanafani, sürgün ve hafıza temasını eserlerine işledi." },
  { key: "ps-hanzala", geography: "filistin", themeLabel: "Sanat", a: "Naci el-Ali", b: "Hanzala Karakteri", fact: "Yüzünü dünyaya dönmeyen 10 yaşındaki Hanzala, Filistinli mülteci çocukların vicdan simgesidir." },
  { key: "ps-dervis", geography: "filistin", themeLabel: "Edebiyat", a: "Mahmud Derviş", b: "Ramallah Müzesi & Şiir", fact: "Filistin’in millî şairi Mahmud Derviş’in anısına Ramallah’ta müze kurulmuştur." },
  { key: "ps-kefiye", geography: "filistin", themeLabel: "Kültür", a: "Kefiye Deseni", b: "Balık Ağı & Zeytin Yaprağı", fact: "Kefiyedeki motifler Akdeniz’i, ticaret yollarını ve zeytin ağaçlarıyla toprağa bağlılığı simgeler." },
  { key: "ps-tatriz", geography: "filistin", themeLabel: "Kültür", a: "Tatriz", b: "UNESCO Filistin Nakış Sanatı", fact: "Tatriz işlemeleri her Filistin köyünün ve şehrinin kendine özgü kültürel imzasını taşır." },

  // ═══ DOĞU TÜRKİSTAN — TARİH & HUKUK (12) ═══
  { key: "dt-1755", geography: "dogu_turkistan", themeLabel: "Tarih", a: "1755", b: "Cungarya’nın Ele Geçirilmesi", fact: "Mançular önce 1755’te Cungarya’yı kontrol altına alıp ardından güneye yöneldi." },
  { key: "dt-1759", geography: "dogu_turkistan", themeLabel: "Tarih", a: "1759", b: "İlk Mançu İstilası", fact: "Dijital Hafıza zaman tüneli ilk Mançu istilasını 1759 yılına tarihler." },
  { key: "dt-1933", geography: "dogu_turkistan", themeLabel: "Tarih", a: "1933 Kaşgar", b: "1. Doğu Türkistan Cumhuriyeti", fact: "12 Kasım 1933’te Kaşgar merkezli Doğu Türkistan İslam Cumhuriyeti ilan edildi." },
  { key: "dt-1944", geography: "dogu_turkistan", themeLabel: "Tarih", a: "1944 Gulca", b: "2. Doğu Türkistan Cumhuriyeti", fact: "İli bölgesindeki Gulca merkezli ikinci cumhuriyet 1944–1949 arasında varlık gösterdi." },
  { key: "dt-karahanli", geography: "dogu_turkistan", themeLabel: "Tarih", a: "Satuk Buğra Han", b: "Karahanlılar & İslamiyet", fact: "10. yüzyılda Karahanlılar döneminde İslamiyet Doğu Türkistan’da resmî medeniyet kimliği oldu." },
  { key: "dt-saidiye", geography: "dogu_turkistan", themeLabel: "Tarih", a: "1514 Yarkent", b: "Saidiye Hanlığı Başkenti", fact: "Sultan Said Han tarafından kurulan hanlık, Uygur kültür ve sanatında altın çağ başlattı." },
  { key: "dt-yakupbey", geography: "dogu_turkistan", themeLabel: "Tarih", a: "Yakup Bey (1865)", b: "Kaşgar Emirliği & Osmanlı Bağı", fact: "19. yüzyılda Yakup Bey döneminde Osmanlı Devleti ile diplomatik bağlar kuruldu." },
  { key: "dt-gulca97", geography: "dogu_turkistan", themeLabel: "Tarih", a: "5 Şubat 1997", b: "Gulca Olayları", fact: "İli vadisinin merkezi Gulca’daki barışçıl taleplere sert müdahale hafızalarda yer etti." },
  { key: "dt-urumci09", geography: "dogu_turkistan", themeLabel: "Tarih", a: "5 Temmuz 2009", b: "Urumçi Olayları", fact: "Urumçi’deki hak arayışı gösterilerinin ardından bölgede sıkı güvenlik politikaları yoğunlaştı." },
  { key: "dt-kamp", geography: "dogu_turkistan", themeLabel: "Hukuk", a: "Toplama Kampları", b: "Yargısız Özgürlükten Alıkoyma", fact: "Resmî belgelerde 'mesleki eğitim merkezi' diye anılan kapalı merkezler hukuki süreç dışındadır." },
  { key: "dt-ayup", geography: "dogu_turkistan", themeLabel: "Dil", a: "Abduweli Ayup", b: "Uygurca Eğitim Mücadelesi", fact: "Dilbilimci Ayup, 2011 sonrası Uygurca anaokulları ve okulları açarak ana dili savundu." },
  { key: "dt-kapalilik", geography: "dogu_turkistan", themeLabel: "Basın", a: "Kapalı Bilgi Alanı", b: "Bağımsız Gözlem Kısıtı", fact: "Kaynaklar, bölgeye bağımsız erişim engeli nedeniyle sayısal tahminlerin temkinle okunması gerektiğini vurgular." },

  // ═══ DOĞU TÜRKİSTAN — ŞEHİRLER, KÜLTÜR & MEDENİYET (12) ═══
  { key: "dt-kasgar", geography: "dogu_turkistan", themeLabel: "Şehir", a: "Kaşgar", b: "İpek Yolu İlim Başkenti", fact: "Kaşgar, İydgah Camii ve kadim medreseleriyle Türk-İslam medeniyetinin incilerindendir." },
  { key: "dt-mahmud", geography: "dogu_turkistan", themeLabel: "Edebiyat", a: "Kaşgarlı Mahmud", b: "Divânu Lugâti’t-Türk (1074)", fact: "Türk dilinin ilk ansiklopedik sözlüğü ve ilk Türk dünyası haritası Kaşgarlı Mahmud’a aittir." },
  { key: "dt-yusuf", geography: "dogu_turkistan", themeLabel: "Edebiyat", a: "Yusuf Has Hâcib", b: "Kutadgu Bilig (1069)", fact: "Kaşgar’da sunulan Kutadgu Bilig, adalet ve devlet ahlakı üzerine yazılmış ilk büyük Türkçe siyasetnamedir." },
  { key: "dt-turfan", geography: "dogu_turkistan", themeLabel: "Mühendislik", a: "Turfan", b: "Yeraltı Kariz Su Kanalları", fact: "Kariz kanalları, Tanrı Dağları’ndan eriyen kar sularını buharlaşmadan çöl vahalarına taşır." },
  { key: "dt-hotan", geography: "dogu_turkistan", themeLabel: "Kültür", a: "Hotan", b: "Yeşim Taşı & Atlas İpeği", fact: "Taklamakan güneyindeki Hotan, binlerce yıldır ipek dokuması ve yeşim taşıyla ünlüdür." },
  { key: "dt-yarkent", geography: "dogu_turkistan", themeLabel: "Müzik", a: "Yarkent & Amannisa Hanım", b: "On İki Makam Geleneği", fact: "16. yüzyılda Yarkent’te derlenen On İki Makam, UNESCO Somut Olmayan Kültürel Miras listesindedir." },
  { key: "dt-urumci", geography: "dogu_turkistan", themeLabel: "Coğrafya", a: "Urumçi", b: "Denize En Uzak Büyük Şehir", fact: "Tanrı Dağları kuzeyindeki Urumçi, okyanuslara en uzak büyük metropol olarak coğrafya tarihindedir." },
  { key: "dt-taklamakan", geography: "dogu_turkistan", themeLabel: "Coğrafya", a: "Taklamakan Çölü", b: "Tarım Havzası’nın Kalbi", fact: "Tarım Havzası’nı çevreleyen vahalar, tarihi İpek Yolu’nun kuzey ve güney duraklarını oluşturur." },
  { key: "dt-doppa", geography: "dogu_turkistan", themeLabel: "Kültür", a: "Doppa", b: "Geleneksel Uygur Başlığı", fact: "Her şehrin (Kaşgar, Hotan, Turfan) kendine has nakışlı doppa deseni bulunur." },
  { key: "dt-atles", geography: "dogu_turkistan", themeLabel: "Kültür", a: "Etles (Atlas) İpeği", b: "Doğal Boyalı Uygur Dokuması", fact: "Özellikle Hotan ve Yarkent’te dokunan etles kumaşı Uygur estetiğinin canlı mirasıdır." },
  { key: "dt-aksu", geography: "dogu_turkistan", themeLabel: "Şehir", a: "Aksu", b: "Tanrı Dağları Vaha Köprüsü", fact: "Aksu, Kaşgar ile Kuça arasında bereketli nehir havzasıyla İpek Yolu’nun kilit durağıdır." },
  { key: "dt-iydgah", geography: "dogu_turkistan", themeLabel: "Mimari", a: "İydgah Camii (1442)", b: "Kaşgar’ın Tarihi Bayram Meydanı", fact: "1442 yılında inşa edilen İydgah Camii, yüzyıllardır Kaşgar’ın manevi merkezidir." },
];
