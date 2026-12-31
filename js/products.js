/**
 * LUREVIA — Merkezi Marka ve Koku Kataloğu
 * ------------------------------------------------------------------
 * İletişim bilgilerinizi güncellemek için SITE_CONFIG nesnesini,
 * yeni koku eklemek veya mevcut kokuları düzenlemek için SCENTS
 * dizisini düzenlemeniz yeterlidir.
 */

const SITE_CONFIG = {
  brandName: "LUREVIA",
  tagline: "Güzel kokularla yeni bir yaşam yolculuğu",
  // WhatsApp numaranızı başında "+" olmadan, ülke kodu ile birlikte yazın (Örn: 905321234567)
  whatsappNumber: "905064202225",
  phoneDisplay: "+90 (506) 420 22 25",
  email: "yusufmemduhoglu@gmail.com",
  instagramHandle: "@lurevia",
  instagramUrl: "https://www.instagram.com/lureviafragrance/",
  location: "İstanbul, Türkiye",
  workingHours: "Pazartesi – Cumartesi, 09:00 – 18:30"
};

const PRODUCT_FORMS = {
  room: {
    id: "room",
    label: "Oda Kokusu",
    shortLabel: "Oda",
    subtitle: "Siyah Kapaklı Kare Cam Difüzör",
    volume: "100 ml",
    longevity: "4 – 5 Hafta Kalıcılık",
    usage: "Salon, yatak odası, ofis ve seçkin yaşam alanları",
    highlight: "Siyah fiber çubuklarla dengeli ve kesintisiz koku yayılımı",
    description:
      "100 ml kare cam şişesi, siyah kapağı ve siyah emici çubuklarıyla mekanlara gün boyu zarif, dengeli ve kalıcı bir imza bırakır.",
    image: "assets/images/category-room.jpg"
  },
  car: {
    id: "car",
    label: "Oto Kokusu",
    shortLabel: "Oto",
    subtitle: "Ahşap Kapaklı Yuvarlak Cam Şişe",
    volume: "10 ml",
    longevity: "3 – 4 Hafta Kalıcılık",
    usage: "Araç içi dikiz aynası ve kişisel seyahat alanları",
    highlight: "Doğal ahşap kapaktan kontrollü ve rafine koku salınımı",
    description:
      "10 ml yuvarlak cam şişesi ve esansı nazikçe içine çeken doğal ahşap kapağıyla her yolculuğu keyifli ve ferah bir ritüele dönüştürür.",
    image: "assets/images/category-car.jpg"
  }
};

const SCENT_FAMILIES = [
  { id: "all", label: "Tüm Kokular" },
  { id: "meyvemsi", label: "Meyvemsi" },
  { id: "ciceksi", label: "Çiçeksi" },
  { id: "ferah", label: "Ferah" },
  { id: "odunsu", label: "Odunsu & Yumuşak" }
];

const SCENTS = [
  {
    id: "mango",
    name: "Mango",
    family: "meyvemsi",
    familyLabel: "Meyvemsi & Tropikal",
    badge: "Tropikal Favori",
    intensity: 4,
    moods: ["enerjik"],
    shortDesc: "Güneşle olgunlaşmış sulu mango ve canlı narenciye dokunuşlarıyla enerjik, neşeli bir atmosfer.",
    story:
      "Tropikal bahçelerin sıcak esintisini mekanlara taşıyan Mango; olgun meyve tatlılığını hafif narenciye ferahlığı ve yumuşak misk tabanıyla dengeleyerek bunaltmayan, ışıl ışıl bir koku deneyimi sunar.",
    notes: {
      top: ["Olgun Mango", "Tatlı Portakal", "Narenciye Kabuğu"],
      heart: ["Şeftali Çiçeği", "Tropikal Meyveler", "Hafif Çarkıfelek"],
      base: ["Beyaz Misk", "Yumuşak Vanilya"]
    },
    images: {
      room: "assets/images/room-mango.jpg",
      car: "assets/images/car-mango.jpg"
    },
    accentColor: "#D89A3C",
    availableForms: ["room", "car"],
    recommendedSpaces: ["Oturma Odası", "Araç İçi", "Giriş & Antre"]
  },
  {
    id: "seftali",
    name: "Şeftali",
    family: "meyvemsi",
    familyLabel: "Meyvemsi & Kadifemsi",
    badge: "Kadifemsi",
    intensity: 4,
    moods: ["enerjik", "zarif"],
    shortDesc: "Taze beyaz şeftali, zarif nektarin çiçeği ve kadifemsi sıcak notaların davetkâr uyumu.",
    story:
      "Yaz sabahlarının yumuşak ışıltısından ilham alan Şeftali; taze koparılmış beyaz şeftalinin doğal tatlılığını zarif çiçek notalarıyla buluşturarak mekanlarda sıcak ve samimi bir iz bırakır.",
    notes: {
      top: ["Beyaz Şeftali", "Taze Kayısı", "Bergamot"],
      heart: ["Nektarin Çiçeği", "Frezya", "Gül Yaprağı"],
      base: ["Kremsi Vanilya", "Yumuşak Misk"]
    },
    images: {
      room: "assets/images/room-seftali.jpg",
      car: "assets/images/car-seftali.jpg"
    },
    accentColor: "#D99B82",
    availableForms: ["room", "car"],
    recommendedSpaces: ["Yaşam Alanı", "Giyinme Odası", "Araç İçi"]
  },
  {
    id: "sandal",
    name: "Sandal",
    family: "odunsu",
    familyLabel: "Odunsu & Sıcak",
    badge: "İmza Koku",
    intensity: 5,
    moods: ["sicak"],
    shortDesc: "Kremsi sandal ağacı, sedir ve sıcak kehribar ile derin, sofistike ve dingin bir karakter.",
    story:
      "LUREVIA'nın en karakteristik odunsu yorumu olan Sandal; değerli sandal ağacının kremsi sıcaklığını sedir ve kehribarla harmanlayarak ofis, salon ve araç içinde prestijli, huzur veren bir ambiyans kurar.",
    notes: {
      top: ["Bergamot", "Hafif Kakule", "Pembe Biber"],
      heart: ["Sandal Ağacı", "Atlas Sediri", "Kaşmir Odunu"],
      base: ["Sıcak Kehribar", "Misk", "Tonka Fasulyesi"]
    },
    images: {
      room: "assets/images/room-sandal.jpg",
      car: "assets/images/car-sandal.jpg"
    },
    accentColor: "#A67C52",
    availableForms: ["room", "car"],
    recommendedSpaces: ["Çalışma Odası", "Salon", "Prestijli Araçlar"]
  },
  {
    id: "pudra",
    name: "Pudra",
    family: "odunsu",
    familyLabel: "Temiz & Yumuşak",
    badge: "Yumuşak Doku",
    intensity: 3,
    moods: ["sicak", "ferah"],
    shortDesc: "Pamuk çiçeği, zarif iris ve temiz misk notalarıyla huzur veren, ipeksi bir temizlik hissi.",
    story:
      "Yeni ütülenmiş keten dokusunun dinginliğini ve nostaljik pudra zarafetini modern bir incelikle yorumlayan Pudra; günün yorgunluğunu hafifleten, sakin ve kusursuz bir temizlik hissi yaratır.",
    notes: {
      top: ["Pamuk Çiçeği", "Aldehit Ferahlığı", "Beyaz İris"],
      heart: ["Bebek Pudrası Akoru", "Beyaz Gül", "Menekşe"],
      base: ["Temiz Misk", "Tatlı Tonka", "Yumuşak Sandal"]
    },
    images: {
      room: "assets/images/room-pudra.jpg",
      car: "assets/images/car-pudra.jpg"
    },
    accentColor: "#C7B8A5",
    availableForms: ["room", "car"],
    recommendedSpaces: ["Yatak Odası", "Banyo", "Araç İçi"]
  },
  {
    id: "japon-kirazi",
    name: "Japon Kirazı",
    family: "ciceksi",
    familyLabel: "Çiçeksi & Zarif",
    badge: "Çok Tercih Edilen",
    intensity: 4,
    moods: ["zarif"],
    shortDesc: "Baharın simgesi sakura yaprakları, manolya ve zarif beyaz misk ile şiirsel bir tazelik.",
    story:
      "Japonya'nın bahar ritüeli hanamiden esinlenen Japon Kirazı; narin sakura çiçeklerinin ipeksi kokusunu hafif kırmızı meyve parıltısıyla dengeleyerek mekanlara zamansız bir zarafet kazandırır.",
    notes: {
      top: ["Kiraz Çiçeği", "Kırmızı Meyveler", "Mandalina"],
      heart: ["Sakura Yaprakları", "Manolya", "Şakayık"],
      base: ["Beyaz Misk", "Hafif Sandal Ağacı"]
    },
    images: {
      room: "assets/images/room-japon-kirazi.jpg",
      car: "assets/images/car-japon-kirazi.jpg"
    },
    accentColor: "#D49AA8",
    availableForms: ["room", "car"],
    recommendedSpaces: ["Salon", "Butik & Mağaza", "Araç İçi"]
  },
  {
    id: "beyaz-cicekler",
    name: "Beyaz Çiçekler",
    family: "ciceksi",
    familyLabel: "Çiçeksi & Sofistike",
    badge: "Sofistike",
    intensity: 4,
    moods: ["zarif"],
    shortDesc: "Gardenya, portakal çiçeği ve beyaz zambak buketinin aydınlık, lüks ve modern yorumu.",
    story:
      "Saf beyaz çiçeklerin zarafetini tek bir şişede toplayan Beyaz Çiçekler; gardenya, sümbülteber ve portakal çiçeğinin aydınlık buketiyle bulunduğu her ortama seçkin bir otel lobisi şıklığı taşır.",
    notes: {
      top: ["Portakal Çiçeği", "Bergamot", "Yeşil Mandalina"],
      heart: ["Gardenya", "Beyaz Zambak", "Sümbülteber"],
      base: ["Kremsi Misk", "Beyaz Sedir"]
    },
    images: {
      room: "assets/images/room-beyaz-cicekler.jpg",
      car: "assets/images/car-beyaz-cicekler.jpg"
    },
    accentColor: "#B69B6E",
    availableForms: ["room", "car"],
    recommendedSpaces: ["Lobi & Resepsiyon", "Salon", "Araç İçi"]
  },
  {
    id: "okyanus",
    name: "Okyanus",
    family: "ferah",
    familyLabel: "Ferah & Akuatik",
    badge: "Ferahlık",
    intensity: 4,
    moods: ["ferah", "enerjik"],
    shortDesc: "Deniz tuzu, berrak ozon esintisi ve su nilüferi ile anında nefes aldıran serinlik.",
    story:
      "Açık denizlerin berrak rüzgarını yaşam alanlarına ve uzun yolculuklara taşıyan Okyanus; mineralli deniz tuzu, taze limon ve su nilüferi akorlarıyla zihni tazeleyen arı bir ferahlık sunar.",
    notes: {
      top: ["Deniz Tuzu", "Ozon Esintisi", "Taze Limon"],
      heart: ["Su Nilüferi", "Lavanta", "Biberiye"],
      base: ["Beyaz Sedir", "Amber Akoru", "Temiz Misk"]
    },
    images: {
      room: "assets/images/room-okyanus.jpg",
      car: "assets/images/car-okyanus.jpg"
    },
    accentColor: "#6F9AB0",
    availableForms: ["room", "car"],
    recommendedSpaces: ["Araç İçi", "Ofis", "Banyo & Antre"]
  },
  {
    id: "yasemin",
    name: "Yasemin",
    family: "ciceksi",
    familyLabel: "Çiçeksi & Büyüleyici",
    badge: "Zaman Ötesi",
    intensity: 5,
    moods: ["zarif", "sicak"],
    shortDesc: "Gece açan yasemin çiçekleri, beyaz çay ve hanımeli notalarıyla asil ve etkileyici bir imza.",
    story:
      "Akdeniz akşamlarının büyüleyici çiçek kokusunu saf bir incelikle sunan Yasemin; taze yeşil yaprak açılışının ardından açılan zengin gece yasemini kalbiyle hafızalarda kalıcı bir iz bırakır.",
    notes: {
      top: ["Yeşil Yapraklar", "Beyaz Çay", "Neroli"],
      heart: ["Gece Yasemini", "Hanımeli", "Ylang Ylang"],
      base: ["Yumuşak Odunsu Notalar", "Beyaz Amber", "Misk"]
    },
    images: {
      room: "assets/images/room-yasemin.jpg",
      car: "assets/images/car-yasemin.jpg"
    },
    accentColor: "#B9A47B",
    availableForms: ["room", "car"],
    recommendedSpaces: ["Salon", "Yatak Odası", "Araç İçi"]
  }
];
