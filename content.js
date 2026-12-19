// Elle yazılan içerik. Rakamların kaynağı yanında durur; kaynaksız rakam eklemeyin.
const DUNYA = "https://www.dunya.com/egitim/universite-mezununda-yeni-tablo-istihdam-dustu-ise-giris-suresi-uzadi-haberi-833425";
const EKO = "https://www.ekonomist.com.tr/egitim/tuik-verileri-aciklandi-en-hizli-is-bulan-ve-en-cok-kazandiran-bolumler-belli-oldu-77098";
const ALO = "https://www.alomaliye.com/2026/07/23/yuksekogretim-istihdam-gostergeleri-2025/";
const FACTS = {
  istihdam: { n: "%73,9", t: "lisans mezunlarının kayıtlı istihdam oranı", s: "TÜİK 2025", u: ALO },
  sure: { n: "14,2 ay", t: "lisans mezunlarının ilk işini bulma süresi, ortalama", s: "TÜİK 2025", u: DUNYA },
  uyum: { n: "%56,7", t: "ücretli çalışan lisans mezunlarından alanına uygun işte olanlar", s: "TÜİK 2025", u: ALO },
  emin: { n: "%46,6", t: "6 ayda iş bulacağından emin olmadığını söyleyen öğrenciler", s: "Youthall anketi", u: "https://www.birgun.net/haber/kriz-pahalilik-guvencesizlik-ulke-kaygi-cenneti-655296" },
  // Bilişim ve iletişim teknolojileri (BİT) alanı, lisans. TÜİK'in resmî bülteni okunamadı; rakamlar bülteni aktaran haberden.
  bitIs: { n: "%76,7", t: "bilişim lisans mezunlarının kayıtlı istihdam oranı. Bütün lisans mezunlarında %73,9", s: "TÜİK 2025, Ekonomist", u: EKO },
  bitSure: { n: "11,4 ay", t: "bilişim lisans mezunlarının ilk işini bulma süresi, ortalama. Bütün lisans mezunlarında 14,2 ay", s: "TÜİK 2025, Ekonomist", u: EKO },
  bitUyum: { n: "%56,1", t: "ücretli çalışan bilişim mezunlarından alanıyla uyumlu bir işte olanlar. Bütün lisans mezunlarında %56,7", s: "TÜİK 2025, Ekonomist", u: EKO },
  ilo: { n: "3 gençten 2'si", t: "dünyada işini kaybetmekten endişeli", s: "ILO 2024", u: "https://www.ilo.org/resource/article/global-employment-trends-youth-2024-figures" },
};

// Fotoğraflar Wikimedia Commons'tan, CC BY-SA 4.0. Altındaki kaynak satırı lisans gereği silinmemeli.
const commons = (file, w) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file) + "?width=" + w;
const PHOTOS = {
  acemoglu: { file: "Daron Acemoglu at 2024 Nobel Prize Conference 4.jpg", at: "50% 30%", alt: "Daron Acemoğlu, 2024 Nobel Ödülü konferansında", by: "Jennifer 8. Lee" },
  hinton: { file: "Geoffrey Hinton at 2024 Nobel Prize Conference 2.jpg", at: "36% 30%", alt: "Geoffrey Hinton, 2024 Nobel Ödülü konferansında", by: "Jennifer 8. Lee" },
};
// Acemoğlu ve Hinton şimdilik gizli. Geri getirmek için true yapın; sayfaları, menüsü ve kayan bölümü birlikte döner.
const SHOW_SPEAKERS = false;
// "quote" yalnızca kaynağında tırnak içinde doğrulanmış söz içindir. Özetleri "gist" alanına yazın.
const VOICES = {
  acemoglu: { quote: "Yapay zekanın geleceği kendi başına doğru olmayacak.", who: "Prof. Daron Acemoğlu", role: "MIT, 2024 Nobel Ekonomi Ödülü", where: "Koç Üniversitesi mezuniyet töreninde gençlere seslenirken, 2026",
    gist: "Acemoğlu'na göre yapay zekâ insanın yerini almak zorunda değil, insanın becerisini tamamlayabilir. Bugünkü yatırımların otomasyona ağırlık verdiği konusunda ise uyarıyor.",
    url: "https://gazeteoksijen.com/bilim-ve-teknoloji/nobel-odullu-ekonomist-daron-acemoglu-yapay-zeka-verimlilikten-cok-guc-ve-serveti-merkezilestiriyor-280518", src: "Gazete Oksijen" },
  hinton: { quote: "Bilgisayar bilimi diploması oldukça uzun bir süre değerli olacak.", where: "Business Insider röportajından çeviri. Haber: Aralık 2025", who: "Prof. Geoffrey Hinton", role: "Toronto Üniversitesi, 2024 Nobel Fizik Ödülü",
    gist: "Hinton, bilgisayar bilimi diplomasının daha uzun süre değerli kalacağını düşünüyor, çünkü bu bölüm kod yazmaktan çok daha fazlasını öğretiyor. Aynı konuşmada sıradan programcılığın tek başına yetmeyeceğini ve yapay zekânın açacağından çok işi ortadan kaldırabileceğini de söylüyor.",
    url: "https://e.vnexpress.net/news/tech/personalities/godfather-of-ai-geoffrey-hinton-says-computer-science-degree-will-remain-valuable-4991596.html", src: "VnExpress" },
};

const WORRIES = [
  { id: "is", say: "Mezun olunca iş bulamayacağım.", ask: "Bu süreç gerçekten nasıl işliyor?",
    answer: "İlk işi bulmak çoğu mezun için aylar sürüyor. Uzaması tek başına senin yetersiz olduğunu göstermez. Çoğu kişinin yaşadığı ama az kişinin anlattığı bir bekleyiş bu.", facts: ["istihdam", "sure"] },
  { id: "bolum", say: "Yanlış bölümdeyim.", ask: "Bölümüm beni neye kadar bağlıyor?",
    answer: "Bölümün bir başlangıç noktası, varış noktası değil. Alanı dışında çalışan çok mezun var. Karar vermeden önce başka bir yolu bir saat denemek, aylarca düşünmekten daha çok şey söyler.", facts: ["uyum"] },
  { id: "geri", say: "Herkes benden ileride.", ask: "Kime göre gerideyim?",
    answer: "Gördüklerin, insanların paylaşmayı seçtikleri. Kimse reddedildiği başvuruyu profiline yazmıyor. Burada seni kimseyle karşılaştırmıyoruz.", facts: ["emin"] },
  { id: "yz", say: "Yapay zekâ işimi elimden alacak.", ask: "Ne değişiyor, bana ne kalıyor?",
    answer: "Bunu kimse kesin bilmiyor, en çok bilenler bile aynı fikirde değil.", facts: ["ilo"], voices: ["hinton", "acemoglu"] },
  { id: "nereden", say: "Nereden başlayacağımı bilmiyorum.", ask: "İlk adım ne kadar küçük olabilir?",
    answer: "Düşündüğünden çok daha küçük. Bütün yolu görmen gerekmiyor. Bir saatlik bir deneme, sana bir sonrakini seçtirecek kadar bilgi verir.", facts: ["emin"] },
];
const FIELDS = {
  web: { name: "Web ve yazılım", wonder: "Bir fikri çalışan bir şeye dönüştürmeyi", trial: "Beğendiğin bir API'den veri çekip tek sayfada listele. Bir saatte ne kadar ilerlersen yeterli.", like: "Bir şeyi çalışır hale getirmek seni bilgisayar başında tuttu mu?" },
  veri: { name: "Veri", wonder: "Bir sorunun cevabını verinin içinde aramayı", trial: "İlgini çeken bir açık veri setini indir. Ona tek bir soru sor ve cevabı bir grafikle göster.", like: "Cevabı bulunca yeni bir soru sormak istedin mi?" },
  ai: { name: "Yapay zekâ", wonder: "Bir makinenin neden yanıldığını anlamayı", trial: "Hazır bir modele aynı soruyu beş farklı biçimde sor. Nerede yanıldığını not al ve nedenini tahmin et.", like: "Modelin neden yanıldığını merak ettin mi?" },
  guvenlik: { name: "Siber güvenlik", wonder: "Bir sistemin nasıl korunduğunu çözmeyi", trial: "OWASP Juice Shop gibi eğitim için yapılmış bir uygulamada tek bir açığı bulmaya çalış. Yalnızca izinli ortamda dene.", like: "Bir sistemin nasıl kırılabileceğini düşünmek hoşuna gitti mi?" },
  mobil: { name: "Mobil ve oyun", wonder: "Cebimde taşıyacağım bir şey yapmayı", trial: "Tek ekranlı bir sayaç uygulaması yap ve kendi telefonunda çalıştır.", like: "Yaptığın şeyi elinde tutmak seni heyecanlandırdı mı?" },
  devops: { name: "Altyapı ve DevOps", wonder: "Bir şeyin hiç durmadan çalışmasını sağlamayı", trial: "Küçük bir projeni Docker ile paketle ve başka bir bilgisayarda çalıştır.", like: "Bir şeyin sorunsuz çalışmasını sağlamak seni tatmin etti mi?" },
};

// Açılış cümlesi ve aşağı indikçe açılan sorular. "data" alanı app.js içindeki DATA_BLOCKS'tan gerçek ilan sayılarını getirir.
const HERO = { title: "Haritasız başladın.", sub: "Herkes öyle başladı.",
  eyebrow: "Bilgisayar mühendisliği ve yakın bölümler için",
  pitch: "Ne yapacağını bilmiyorsan doğru yerdesin. Aklındaki soruyla bir kapıdan gir; cevabı şirketlerin bugün açık olan ilanlarında ve resmî istatistiklerde birlikte bulalım. Sonunda bu hafta atacağın tek adımı söyleyelim." };

// Meslek seçimi. Bu prototip bilgisayar mühendisliği ve yakın bölümler içindir; diğer bölümler sonra eklenecek.
// "live: true" olan bölümler aynı teknik ilanları kullanır.
const DEPTS = [
  { id: "bm", t: "Bilgisayar mühendisliği", live: true },
  { id: "ym", t: "Yazılım mühendisliği", live: true },
  { id: "bb", t: "Bilgisayar bilimleri, matematik-bilgisayar", live: true },
  { id: "ybs", t: "Yönetim bilişim sistemleri" },
  { id: "eem", t: "Elektrik-elektronik mühendisliği" },
  { id: "end", t: "Endüstri mühendisliği" },
];
// Her meslek bir ilan alanına bağlıdır. "bls": ABD Çalışma İstatistikleri Bürosu, 2025-35 projeksiyonu ve Mayıs 2025 medyan yıllık ücret.
// ABD verisidir; Türkiye'yi göstermez. Birebir karşılığı olmayan meslekte en yakın BLS mesleği yazılır ve "near" notu düşülür.
const BLS_ALL = 3; // bütün mesleklerin ortalama büyümesi, 2025-35
const BLS = "https://www.bls.gov/ooh/";
const ROLES = {
  web: { t: "Yazılım geliştirici", e: "Web, backend, full-stack", d: "İnsanların her gün kullandığı uygulamaların arkasındaki kodu yazar. Bilgisayar mühendisliği mezunlarının en sık girdiği yol.",
    bls: { n: "Yazılım geliştiriciler", g: 10, pay: 135980, u: BLS + "computer-and-information-technology/software-developers.htm" } },
  veri: { t: "Veri bilimci, veri mühendisi", e: "Analiz, veri hatları, istatistik", d: "Verinin içindeki cevabı bulur ya da o veriyi taşıyan sistemleri kurar.",
    bls: { n: "Veri bilimciler", g: 35, pay: 120230, u: BLS + "math/data-scientists.htm" } },
  ai: { t: "Yapay zekâ, makine öğrenmesi mühendisi", e: "Model eğitimi, LLM uygulamaları", d: "Modelleri eğitir, değerlendirir ve ürünlere yerleştirir.",
    bls: { n: "Bilgisayar ve bilişim araştırmacıları", g: 22, pay: 140300, u: BLS + "computer-and-information-technology/computer-and-information-research-scientists.htm",
      near: "BLS'de ayrı bir meslek değil; en yakını bu. Giriş için genellikle yüksek lisans isteniyor." } },
  guvenlik: { t: "Siber güvenlik uzmanı", e: "Savunma, sızma testi, olay müdahalesi", d: "Sistemleri saldırılara karşı korur, açıkları saldırganlardan önce bulur.",
    bls: { n: "Bilgi güvenliği analistleri", g: 21, pay: 129180, u: BLS + "computer-and-information-technology/information-security-analysts.htm" } },
  devops: { t: "DevOps, bulut mühendisi", e: "Altyapı, otomasyon, güvenilirlik", d: "Yazılımın kesintisiz çalışmasını, kurulmasını ve ölçeklenmesini sağlar.",
    bls: { n: "Bilgisayar ağı mimarları", g: 8, pay: 134050, u: BLS + "computer-and-information-technology/computer-network-architects.htm",
      near: "BLS'de ayrı bir meslek değil; en yakını bu. Klasik ağ ve sistem yöneticiliği ise aynı dönemde %4 küçülüyor." } },
  mobil: { t: "Mobil ve oyun geliştirici", e: "iOS, Android, Unity", d: "Telefonda çalışan uygulamaları ve oyunları yapar. Türkiye'de oyun stüdyoları güçlü.",
    bls: { n: "Yazılım geliştiriciler", g: 10, pay: 135980, u: BLS + "computer-and-information-technology/software-developers.htm", near: "BLS'de ayrı değil; yazılım geliştiricilerle birlikte sayılıyor." } },
};
const WEF = { u: "https://www.weforum.org/stories/2025/01/future-of-jobs-report-2025-the-fastest-growing-and-declining-jobs/",
  t: "Dünya Ekonomik Forumu'nun 2025 raporunda yüzde olarak en hızlı büyüyen meslekler büyük veri uzmanları, fintek mühendisleri ve yapay zekâ ve makine öğrenmesi uzmanları." };

// Açılıştan sonraki "sorun" bölümü. Rakamlar FACTS'ten gelir, kaynaksız rakam eklemeyin.
const PROBLEM = { h: "İş var, yol belirsiz", facts: ["emin", "bitIs", "bitSure", "bitUyum"],
  text: "Bilişim mezunları diğer alanlardan daha çabuk iş buluyor. Yine de her on mezundan dördü alanıyla uyumlu bir işte değil ve öğrencilerin yarısına yakını geleceğinden emin değil. Eksik olan iş değil, yön." };

// Nasıl çalışır: üç adım.
const HOW = [
  { t: "Mesleğini seç", d: "Bilgisayar mühendisliğinden açılan altı meslekten birini seç. Kararsızsan hepsini yan yana karşılaştır." },
  { t: "Bildiklerini işaretle", d: "Derste görüp küçük bir şey yapabildiğin becerileri seç. Hesap yok, seçimlerin cihazından çıkmaz." },
  { t: "Tek bir adım al", d: "O mesleğe yakınlığını en çok artıracak beceriyi ve onu bir saatte denemenin yolunu söyleriz." },
];

// Alternatiflerle karşılaştırma. Rakiplerle ilgili yalnızca genel, doğrulanabilir şeyler yazın.
const COMPARE = {
  cols: ["Gerçek ilan verisi", "Sana özel", "Ne öğreneceğini söyler", "Kaynağını gösterir"],
  rows: [
    { n: "İlan siteleri", e: "Kariyer.net, LinkedIn", v: [1, 0, 0, 1], note: "İlanları tek tek gösterir, bir alanın bütününü özetlemez." },
    { n: "Yol haritaları", e: "roadmap.sh gibi", v: [0, 0, 1, 1], note: "Herkese aynı sabit listeyi verir, piyasadaki talebe göre değişmez." },
    { n: "Sohbet botuna sormak", e: "Genel amaçlı yapay zekâ", v: [0, 1, 1, 0], note: "Cevap her seferinde değişebilir, hangi veriye dayandığı belli değildir." },
    { n: "Kariyer merkezi, danışman", e: "Üniversite birimleri", v: [0, 1, 1, 0], note: "Değerli ama randevu ister, herkese yetişemez." },
    { n: "Skadi", e: "Bu proje", v: [1, 1, 1, 1], note: "Açık ilanlardan hesaplar, sana özel tek bir adım önerir, yöntemini ve sınırlarını açıkça yazar.", us: true },
  ],
};
const QUESTIONS = [
  { id: "is", scene: "is", tab: "Mezun olunca", q: "Mezun olunca beni ne bekliyor?", punch: "Bir kapı kapalı diye koridor bitmiyor.", text: "İstihdam, bekleme süresi, yapay zekânın etkisi ve yurt dışı. Gerçek rakamlarla.",
    parts: [["sans", "İş bulabilecek miyim?"], ["sure", "Ne kadar beklerim?"], ["uyum", "Kendi alanımda mı çalışırım?"], ["geri", "Herkes benden ileride mi?"], ["yz", "Yapay zekâ işimi alacak mı?"], ["yurtdisi", "Yurt dışında şansım var mı?"]] },
  { id: "yol", scene: "alan", tab: "Nereden başlamalı?", q: "Nereden başlamalıyım?", punch: "Bugün seçtiğin yol, ömür boyu seçtiğin yol değil.", text: "Alanların ve teknolojilerin karşılaştırması. Topladığımız iş ilanlarından hesaplandı.",
    parts: [["alan", "Hangi alan bana göre?"], ["ders", "Derslerim yeterli mi?"], ["teknoloji", "Hangi teknolojiyle başlamalıyım?"], ["sinif", "İkinci sınıftaysam ne yapmalıyım?"]] },
  { id: "gundem", scene: "yz", tab: "Gelişmeler", q: "Yazılım dünyasında neler oluyor?", punch: "Giriş basamağı, yapay zekâ araçları ve alanın içinden sesler. Her biri kaynağıyla.", text: "",
    parts: [["haber", "Son gelişmeler"], ["rakam", "Rakamlarla yapay zekâ"], ["paylasim", "Alanın içinden sesler"]] },
];

// Soruların altındaki "Kendine bak" bölümü ve menüsü. Sıra önemli: en çok işe yarayan önce.
// Beceri tanıma doğruluk kontrolü (ayrıntı: data/kontrol.md). Kurallar düzeltilmeden önceki ölçüm.
const CHECK = { date: "19.12.2026", n: 30, tr: 10, skills: 168, right: 161, fields: 26,
  by: "Her eşleşme, ilan metninde geçtiği cümleyle birlikte okunarak değerlendirildi." };

const TOOLS = [
  { go: "beceri", t: "Bildiklerimi ilanlarla karşılaştır", d: "Bildiğin becerileri seç. Hangi alana ne kadar yakın olduğunu ve önce neyi öğrenmenin en çok işe yarayacağını gör.", cta: "Karşılaştır" },
  { go: "endeks", t: "Beceri Endeksi", d: "Piyasa hangi becerileri istiyor? Alanlara, bölgeye ve yeni mezun ilanlarına göre grafikler ve sıralanabilir tablo.", cta: "Endekse bak" },
  { go: "turkiye", t: "Türkiye'deki açık ilanlar", d: "Türkiye'de şu an açık olan teknik ilanlar, istedikleri becerilerle birlikte. Yeni mezuna açık olanlar işaretli.", cta: "İlanlara bak" },
  { go: "kaygi", t: "Kaygını adım adım ele al", d: "Seni en çok kaygılandıran cümleyi seç, kısa bir cevap oku ve bir saatlik bir deneme yap. Başta ve sonda ne kadar net hissettiğini karşılaştır.", cta: "Başla" },
  { go: "nasil", t: "Veri nereden geliyor?", d: "İlanların kaynağı, hesabın nasıl yapıldığı, doğruluk kontrolü ve bilmediklerimiz.", cta: "Yöntemi oku" },
];

// Gelişmeler bölümü. Haberi kaynağından okuyup kendi cümlenizle yazın, NEWS_DATE'i de güncelleyin.
const NEWS_DATE = "2026-12-19";
const NEWS = [
  { d: "2026-12-08", t: "Yazılımda giriş basamağı daralıyor", x: "ABD'de en çok iki yıl deneyim isteyen yazılımcı ilanlarının payı dört yılda %19,3'ten %14,1'e indi.", w: "Toplam yazılımcı istihdamı büyüyor, ama işi işte öğretmeye istekli şirket azalıyor. Projelerin daha çok önem kazanıyor.", s: "Fortune", u: "https://fortune.com/2026/12/08/young-workers-ai-entry-level-software-jobs-bar-going-up-burning-glass-girls-who-code/" },
  { d: "2026-10-28", t: "GitHub'da rekor yıl", x: "Geliştiriciler son 12 ayda GitHub'a 17,9 milyar kez kod gönderdi. Bu, 2024 ve 2025'in toplamından fazla.", w: "TypeScript birinciliğini korudu, en hızlı büyüyen büyük dil Rust oldu.", s: "GitHub Octoverse", u: "https://blog.github.com/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/" },
  { d: "2026-10-14", t: "Linux, yapay zekâ kullanımını bildirme zorunluluğunu kaldırıyor", x: "Çekirdek geliştiricileri, koda yardımcı olan aracı belirten etiketi bırakma kararı aldı. Linus Torvalds araca değil, gönderenin kodunu anlayıp anlamadığına bakıyor.", w: "Yapay zekâyla yazmak sorun değil, yazdığını açıklayamamak sorun.", s: "The Register", u: "https://www.theregister.com/ai-and-ml/2026/10/14/linux-kernel-devs-drop-obligatory-confession-of-ai-tool-usage/5303140" },
];
// Gerçek X paylaşımları. Gömme betiği yüklenmez: özet ve bağlantı gösterilir, çevrimdışı da görünür. "gist" bizim özetimizdir; alıntı gibi yazmayın.
const POSTS = [
  { id: "2105569301944238403", at: "antirez", who: "Salvatore Sanfilippo", role: "Redis'in yaratıcısı, 1 Ekim 2026", gist: "Yeni başlayanlara önerisi: Yapay zekâyla zaman kazan, ama gelişmek için yorumlayıcı ya da oyun gibi programları elle yaz." },
  { id: "2026731645169185220", at: "karpathy", who: "Andrej Karpathy", role: "OpenAI kurucu ekibinden, 25 Şubat 2026", gist: "Programlamanın birkaç ayda yavaş yavaş değil, bir anda değiştiğini ve kodlama ajanlarının yeni yeni gerçekten çalıştığını anlatıyor." },
  { id: "1886192184808149383", at: "karpathy", who: "Andrej Karpathy", role: "2 Şubat 2025", gist: "“Vibe coding” kavramının doğduğu paylaşım." },
];
// Üst menü: [görünen ad, sayfa]. Yeni sayfa eklemek için PAGES'e yazıp buraya bağlayın.
const MENU = [
  { t: "Meslekler", items: [["Bütün meslekleri karşılaştır", "s-meslekler"], ...Object.entries(ROLES).map(([k, r]) => [r.t, "m-" + k])] },
  { t: "Hakkında", items: [["Skadi nedir?", "hakkinda"], ["Neden bu konu?", "neden"]] },
  { t: "Merak ettiklerin", items: QUESTIONS.map(q => [q.q, "s-" + q.id]) },
  { t: "Kendine bak", items: TOOLS.map(x => [x.t, x.go]) },
  ...(SHOW_SPEAKERS ? [{ t: "Konuşanlar", items: Object.entries(VOICES).map(([k, v]) => [v.who, "kisi-" + k]) }] : []),
  { t: "Beceri Endeksi", go: "endeks" },
  { t: "Açık veri", go: "veri" },
  { t: "Destek", go: "destek" },
  { t: "Ekip", go: "ekip" },
];
const PAGES = {
  hakkinda: { group: "Hakkında", h: "Skadi nedir?", body: `<p class="lead">Gelecek kaygısı yaşayan üniversite öğrencileri için hazırlanan bir site.</p>
    <p>Mezuniyet yaklaştıkça aynı sorular dönüp duruyor: İş bulabilecek miyim? Doğru bölümde miyim? Herkes benden ileride mi?</p>
    <p>Skadi bu soruları küçümsemeden ele alır. Güvenilir kaynakların ne gösterdiğini çizimlerle ve sade bir dille anlatır.</p>
    <p>Sonra kaygıyı somut bir soruya çevirir: Bildiklerin, şirketlerin bugün aradığı becerilere ne kadar yakın? Bunu şirketlerin kendi sitelerinde yayınladığı açık iş ilanlarından hesaplar ve sana öğrenmen gereken tek bir sonraki beceriyi söyler.</p>
    <p>Skadi bir tedavi veya teşhis aracı değildir.</p>` },
  neden: { group: "Hakkında", h: "Neden bu konu?", facts: ["emin", "ilo"], body: `<p class="lead">Çünkü bunu biz de yaşıyoruz.</p>
    <p>Bilgisayar mühendisliği öğrencisiyiz. Aynı kaygıyı hem kendimizde hem başka bölümlerdeki arkadaşlarımızda görüyoruz. Çoğumuz bunu yalnızca kendisi yaşıyor sanıyor.</p>` },
  destek: { group: "Destek", h: "Bunu tek başına taşımak zorunda değilsin", body: `<p class="lead">Kaygı uykunu, derslerini veya günlük hayatını etkiliyorsa biriyle konuşmanın zamanı gelmiş olabilir.</p>
    <h2>Üniversitende</h2><p>Üniversitelerin psikolojik danışma birimleri öğrencilerle görüşür. Nasıl randevu alacağını üniversitenin sitesinden veya öğrenci işlerinden öğrenebilirsin.</p>
    <h2>Yakınında</h2><p>Güvendiğin bir arkadaşına, ailenden birine veya danışman hocana tek bir cümleyle başlayabilirsin: “Bu aralar geleceği çok düşünüyorum.”</p>
    <h2>Acil durumda</h2><p>Kendine zarar verme düşüncen varsa bekleme, <a href="tel:112">112</a>'yi ara.</p>` },
};
