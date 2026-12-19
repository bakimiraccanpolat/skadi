// Elle yazılan içerik. Rakamların kaynağı yanında durur; kaynaksız rakam eklemeyin.
const DUNYA = "https://www.dunya.com/egitim/universite-mezununda-yeni-tablo-istihdam-dustu-ise-giris-suresi-uzadi-haberi-833425";
const ALO = "https://www.alomaliye.com/2026/07/23/yuksekogretim-istihdam-gostergeleri-2025/";
const FACTS = {
  istihdam: { n: "%73,9", t: "lisans mezunlarının kayıtlı istihdam oranı", s: "TÜİK 2025", u: ALO },
  sure: { n: "14,2 ay", t: "lisans mezunlarının ilk işini bulma süresi, ortalama", s: "TÜİK 2025", u: DUNYA },
  uyum: { n: "%56,7", t: "ücretli çalışan lisans mezunlarından alanına uygun işte olanlar", s: "TÜİK 2025", u: ALO },
  emin: { n: "%46,6", t: "6 ayda iş bulacağından emin olmadığını söyleyen öğrenciler", s: "Youthall anketi", u: "https://www.birgun.net/haber/kriz-pahalilik-guvencesizlik-ulke-kaygi-cenneti-655296" },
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
  eyebrow: "Gelecek kaygısı yaşayan bilişim öğrencileri için",
  pitch: "Skadi, bildiğin becerileri şirketlerin bugün açık olan gerçek iş ilanlarıyla karşılaştırır. Hangi alana ne kadar yakın olduğunu ve bu hafta öğrenmen gereken tek beceriyi söyler.",
  cta: "Bildiklerimi seç", cta2: "Önce soruları oku",
  // Açılıştaki örnek sonuç bu becerilerle, gerçek veriden hesaplanır.
  sample: ["Python", "SQL", "Git"] };

// Açılıştan sonraki "sorun" bölümü. Rakamlar FACTS'ten gelir, kaynaksız rakam eklemeyin.
const PROBLEM = { h: "Kaygı yaygın, pusula yok", facts: ["emin", "sure", "uyum", "ilo"],
  text: "Öğrenciler ne öğrenmeleri gerektiğini sosyal medyadaki başarı hikâyelerinden ve birbirinden çelişen tavsiyelerden çıkarmaya çalışıyor. Piyasanın gerçekte ne istediğini gösteren, kişiye özel ve ücretsiz bir kaynak yok." };

// Nasıl çalışır: üç adım.
const HOW = [
  { t: "Bildiklerini seç", d: "Derste görüp küçük bir şey yapabildiğin becerileri işaretle. Hesap yok, seçimlerin cihazından çıkmaz." },
  { t: "Gerçek ilanlarla karşılaştır", d: "Şirketlerin kendi sitelerindeki açık ilanlardan, her alanın istediği becerilerin ne kadarını bildiğini görürsün." },
  { t: "Tek bir adım al", d: "Yakınlığını en çok artıracak beceriyi ve onu bir saatte denemenin yolunu söyleriz. Yalnızca bir tane." },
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
  { id: "is", tab: "İş bulur muyum?", q: "Mezun olunca iş bulabilecek miyim?", punch: "Bir kapı kapalı diye koridor bitmiyor.", text: "İlk işi bulmak çoğu kişi için aylar sürüyor. Uzun sürmesi, yetersiz olduğun anlamına gelmez.", facts: ["istihdam", "sure"] },
  { id: "alan", tab: "Hangi alan?", q: "Yazılım mı, siber güvenlik mi, yapay zekâ mı?", punch: "Bugün seçtiğin yol, ömür boyu seçtiğin yol değil.", text: "Alanların ortak bir zemini var. Birinde öğrendiğin şeyin çoğu diğerinde de işine yarar.", data: "alan" },
  { id: "ders", tab: "Derslerim yeter mi?", q: "Üniversitede öğrendiklerim yeterli mi?", punch: "Çantanda sandığından fazlası var.", text: "Dersler temeli verir, tek başına yetmez. Eksik kalan çoğu zaman yeni bir bilgi değil, bildiğinle yapılmış küçük bir projedir.", data: "ders" },
  { id: "geri", tab: "Geride miyim?", q: "Herkes benden daha mı ileride?", punch: "Aynı yarışta değilsiniz ki.", text: "İnsanlar başardıklarını paylaşır, reddedildikleri başvuruyu paylaşmaz. Gördüğün sıralama gerçek sıralama değil.", facts: ["emin"] },
  { id: "yz", tab: "Yapay zekâ?", q: "Yapay zekâ mesleğimi elimden alacak mı?", punch: "O pencereleri açıyor. Hangisinin doğru olduğuna kim bakacak?", text: "Bunu kimse kesin bilmiyor. Ama kontrol etmek, seçmek ve sorumluluk almak hâlâ insanın işi.", facts: ["ilo"], voices: ["hinton", "acemoglu"] },
  { id: "teknoloji", tab: "Neyle başlasam?", q: "Hangi teknolojiyi öğrenmeye başlamalıyım?", punch: "Bütün kutuları taşımana gerek yok. Bir tane al.", text: "Bir dili küçük bir proje bitirecek kadar öğrenmek, beş dile göz atmaktan daha çok işe yarar.", data: "teknoloji" },
  { id: "sinif", tab: "2. sınıftayım", q: "Şu an ikinci sınıftaysam ne yapmam gerekiyor?", punch: "Bir basamak yeter. Merdivenin tamamı değil.", text: "İkinci sınıf geç değil, denemek için en rahat zaman. Şimdi yanlış seçmenin bedeli çok küçük.",
    more: `<ol class="road"><li><b>Bu hafta:</b> Merak ettiğin bir konuyu bir saat dene.</li><li><b>Bu dönem:</b> Küçük bir proje bitir ve GitHub'a koy.</li><li><b>Yazın:</b> Staj ara ya da bir topluluğun projesine katıl.</li><li><b>Üçüncü sınıfta:</b> Sevdiğin şeyde biraz derinleş.</li></ol><p class="note">Bu bizim önerimiz, kesin bir kural değil.</p>` },
  { id: "yurtdisi", tab: "Yurt dışı?", q: "Yurt dışında çalışma şansım var mı?", punch: "Kapı var. Anahtarı herkes için farklı.", text: "Yeni başlayanlara açık ilanlar var. Vize ve dil koşulları ülkeye göre değişiyor, bunları ölçmedik.", data: "yurtdisi" },
];

// Soruların altındaki "Kendine bak" bölümü ve menüsü. Sıra önemli: en çok işe yarayan önce.
// Beceri tanıma doğruluk kontrolü (ayrıntı: data/kontrol.md). Kurallar düzeltilmeden önceki ölçüm.
const CHECK = { date: "19.12.2026", n: 30, tr: 10, skills: 168, right: 161, fields: 26,
  by: "Kontrolü bir yapay zekâ asistanı (Claude) ilan metinlerindeki eşleşen cümleleri okuyarak yaptı, insan kontrolü değildir." };

const TOOLS = [
  { go: "beceri", t: "Bildiklerimi ilanlarla karşılaştır", d: "Bildiğin becerileri seç. Hangi alana ne kadar yakın olduğunu ve önce neyi öğrenmenin en çok işe yarayacağını gör.", cta: "Karşılaştır" },
  { go: "endeks", t: "Beceri Endeksi", d: "Piyasa hangi becerileri istiyor? Alanlara, bölgeye ve yeni mezun ilanlarına göre grafikler ve sıralanabilir tablo.", cta: "Endekse bak" },
  { go: "turkiye", t: "Türkiye'deki açık ilanlar", d: "Türkiye'de şu an açık olan teknik ilanlar, istedikleri becerilerle birlikte. Yeni mezuna açık olanlar işaretli.", cta: "İlanlara bak" },
  { go: "kaygi", t: "Kaygını adım adım ele al", d: "Seni en çok kaygılandıran cümleyi seç, kısa bir cevap oku ve bir saatlik bir deneme yap. Başta ve sonda ne kadar net hissettiğini karşılaştır.", cta: "Başla" },
  { go: "nasil", t: "Veri nereden geliyor?", d: "İlanların kaynağı, hesabın nasıl yapıldığı, doğruluk kontrolü ve bilmediklerimiz.", cta: "Yöntemi oku" },
];

// Üst menü: [görünen ad, sayfa]. Yeni sayfa eklemek için PAGES'e yazıp buraya bağlayın.
const MENU = [
  { t: "Hakkında", items: [["Skadi nedir?", "hakkinda"], ["Neden bu konu?", "neden"]] },
  { t: "Sorular", items: QUESTIONS.map(q => [q.q, "s-" + q.id]) },
  { t: "Kendine bak", items: TOOLS.map(x => [x.t, x.go]) },
  ...(SHOW_SPEAKERS ? [{ t: "Konuşanlar", items: Object.entries(VOICES).map(([k, v]) => [v.who, "kisi-" + k]) }] : []),
  { t: "Beceri Endeksi", go: "endeks" },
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
