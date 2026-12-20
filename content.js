// Elle yazılan içerik. Rakamların kaynağı yanında durur; kaynaksız rakam eklemeyin.
const DUNYA = "https://www.dunya.com/egitim/universite-mezununda-yeni-tablo-istihdam-dustu-ise-giris-suresi-uzadi-haberi-833425";
const EKO = "https://www.ekonomist.com.tr/egitim/tuik-verileri-aciklandi-en-hizli-is-bulan-ve-en-cok-kazandiran-bolumler-belli-oldu-77098";
const ALO = "https://www.alomaliye.com/2026/07/23/yuksekogretim-istihdam-gostergeleri-2025/";
// Günlük akışta finans/yatırım içerikli haber gösterme (öğrenci sitesinde yatırım tavsiyesi izlenimi vermesin).
const FEED_NOISE = /yükseliş potansiyeli|hedef fiyat|hisse|borsa|kripto|coin\b|price target|stock pick|yatırım tavsiye/i;
const feedOK = x => x && !FEED_NOISE.test(`${x.t} ${x.s}`) && !/investing\.com|vietnam\.vn/i.test(`${x.s} ${x.u}`);
const FACTS = {
  istihdam: { n: "%73,9", t: "lisans mezunlarının kayıtlı istihdam oranı", s: "TÜİK 2025", u: ALO },
  sure: { n: "14,2 ay", t: "lisans mezunlarının ilk işini bulma süresi, ortalama", s: "TÜİK 2025, Alomaliye", u: ALO },
  uyum: { n: "%56,7", t: "ücretli çalışan lisans mezunlarından alanına uygun işte olanlar", s: "TÜİK 2025", u: ALO },
  emin: { n: "%46,6", t: "6 ayda iş bulacağından emin olmadığını söyleyen öğrenciler", s: "Youthall anketi", u: "https://www.birgun.net/haber/kriz-pahalilik-guvencesizlik-ulke-kaygi-cenneti-655296" },
  // Bilişim ve iletişim teknolojileri (BİT) alanı, lisans. TÜİK'in resmî bülteni okunamadı; rakamlar bülteni aktaran haberden.
  bitIs: { n: "%76,7", t: "bilişim lisans mezunlarının kayıtlı istihdam oranı. Bütün lisans mezunlarında %73,9", s: "TÜİK 2025, Ekonomist", u: EKO },
  bitSure: { n: "11,4 ay", t: "bilişim lisans mezunlarının ilk işini bulma süresi, ortalama. Bütün lisans mezunlarında 14,2 ay", s: "TÜİK 2025, Ekonomist", u: EKO },
  bitUyum: { n: "%56,1", t: "ücretli çalışan bilişim mezunlarından alanıyla uyumlu bir işte olanlar. Bütün lisans mezunlarında %56,7", s: "TÜİK 2025, Ekonomist", u: EKO },
  ogrenci: { n: "87.788", t: "öğrenciyle bilgisayar mühendisliği, YÖK verisinde lisans düzeyindeki uygulamalı programların en kalabalığı. Önlisans bilgisayar programcılığında ayrıca 56.615", s: "YÖK, Kasım 2025", u: "https://www.cumhuriyet.com.tr/egitim/yok-turkiye-de-6-7-milyon-yuksekogretim-ogrencisi-187-bin-ogretim-elemani-bulunuyor-2450609" },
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
  web: { name: "Full-Stack ve yazılım", wonder: "Bir fikri baştan sona çalışan bir ürüne dönüştürmeyi", trial: "Beğendiğin bir API'den veri çekip tek sayfada listele. Bir saatte ne kadar ilerlersen yeterli.", like: "Bir şeyi çalışır hale getirmek seni bilgisayar başında tuttu mu?" },
  backend: { name: "Backend ve sistemler", wonder: "Yüksek trafikli servislerin ve veritabanlarının mimarisini kurmayı", trial: "Python FastAPI ya da Go ile tek bir REST uç noktası yaz ve yerel veritabanına kayıt ekle.", like: "Arka plandaki veri akışını ve hızı tasarlamak hoşuna gitti mi?" },
  frontend: { name: "Frontend ve arayüz", wonder: "Kullanıcının doğrudan dokunduğu hızlı ve temiz arayüzler kurmayı", trial: "HTML, CSS ve küçük bir JavaScript ile etkileşimli bir filtreleme kartı yap.", like: "Görsel ayrıntıları ve etkileşimi düzeltmek seni sardı mı?" },
  veri: { name: "Veri bilimi ve mühendisliği", wonder: "Bir sorunun cevabını verinin içinde aramayı", trial: "İlgini çeken bir açık veri setini indir. Ona tek bir soru sor ve cevabı bir grafikle göster.", like: "Cevabı bulunca yeni bir soru sormak istedin mi?" },
  ai: { name: "Yapay zekâ ve ML", wonder: "Bir makinenin neden yanıldığını anlamayı", trial: "Hazır bir modele aynı soruyu beş farklı biçimde sor. Nerede yanıldığını not al ve nedenini tahmin et.", like: "Modelin neden yanıldığını merak ettin mi?" },
  guvenlik: { name: "Siber güvenlik", wonder: "Bir sistemin nasıl korunduğunu çözmeyi", trial: "OWASP Juice Shop gibi eğitim için yapılmış bir uygulamada tek bir açığı bulmaya çalış. Yalnızca izinli ortamda dene.", like: "Bir sistemin nasıl kırılabileceğini düşünmek hoşuna gitti mi?" },
  devops: { name: "DevOps, SRE ve bulut", wonder: "Bir şeyin hiç durmadan çalışmasını sağlamayı", trial: "Küçük bir projeni Docker ile paketle ve başka bir bilgisayarda çalıştır.", like: "Bir şeyin sorunsuz çalışmasını sağlamak seni tatmin etti mi?" },
  mobil: { name: "Mobil uygulama", wonder: "Cebinde çalışan hızlı ve akıcı telefon uygulamaları geliştirmeyi", trial: "Flutter veya React Native ile iki ekranlı basit bir not uygulaması açıp simülatörde çalıştır.", like: "Kendi telefonunda çalışan bir arayüz görmek seni heyecanlandırdı mı?" },
  oyun: { name: "Oyun ve grafik", wonder: "Bilgisayarda oynanan bir oyun ve 3B dünya kurmayı", trial: "Godot ya da Unity ile tek ekranlı basit bir 2D oyun kur ve çalıştır: hareket eden bir karakter ve bir engel yeter.", like: "Oyunun küçük bir parçasını çalışır hale getirmek seni heyecanlandırdı mı?" },
  qa: { name: "Test otomasyonu ve QA", wonder: "Hataları kullanıcıdan önce yakalayan otomatik test sistemleri kurmayı", trial: "Playwright ile bir web sayfasını açıp başlığını ve bir düğmenin çalıştığını doğrulayan 10 satırlık test yaz.", like: "Bozulabilecek kenar durumları önceden yakalamak hoşuna gitti mi?" },
  gomulu: { name: "Gömülü sistemler ve robotik", wonder: "Donanıma doğrudan konuşan, gerçek dünyada hareket eden yazılımlar yazmayı", trial: "Wokwi gibi ücretsiz bir tarayıcı simülatöründe C/C++ ile bir sensör okuyup LED yak.", like: "Kodun fiziksel ya da donanıma yakın bir karşılığını görmek ilgini çekti mi?" },
};

// "Nelere ilgin var?" testi. Bilgi değil merak sorulur; her seçenek bir ya da iki ilan alanına puan verir.
// Bu bir kişilik testi değildir, yalnızca cevapları ilan alanlarıyla eşleştirir. Her soruda birden fazla seçenek seçilebilir.
const INTERESTS = [
  { q: "Bir gün nasıl geçse daha çok keyif alırsın?", o: [
    ["Bir arayüzü tasarlayıp ekranda pürüzsüz canlandığını görerek", ["frontend", "web"]],
    ["Yüksek trafikli bir servisin mimarisini ve hızını kurarak", ["backend", "devops"]],
    ["Bir tablodaki örüntüyü ya da gizli ilişkiyi yakalayarak", ["veri"]],
    ["Bir yapay zekâ modelinin nasıl karar verdiğini kurcalayarak", ["ai"]],
    ["Bir sistemi korumanın ya da açıklarını bulmanın yolunu arayarak", ["guvenlik", "qa"]],
    ["Telefon oyunu, 3B sahne ya da donanıma yakın yazılım geliştirerek", ["oyun", "mobil", "gomulu"]]] },
  { q: "Hangi haberi ilk açarsın?", o: [
    ["Yeni bir yapay zekâ modeli ve ajan mimarisi tanıtıldı", ["ai"]],
    ["Büyük bir şirket veri sızıntısı yaşadı, teknik analizi yayınlandı", ["guvenlik"]],
    ["Merakla beklenen bir oyun motoru veya mobil uygulama çıktı", ["oyun", "mobil"]],
    ["Bir web uygulaması milyonlarca kullanıcıyı saniyeler içinde kaldırdı", ["backend", "web", "frontend"]],
    ["Seçim veya ekonomi verilerini haritalarla anlatan bir analiz yayınlandı", ["veri"]],
    ["Dev bir site saatlerce çöktü ya da bir otonom robot yeni rekor kırdı", ["devops", "gomulu", "qa"]]] },
  { q: "Bir ekip projesinde hangi işi kapmak istersin?", o: [
    ["Kullanıcının dokunduğu web veya mobil ekranları yapmak", ["frontend", "mobil"]],
    ["Sunucuyu, API'leri ve veritabanını kurmak", ["backend", "web"]],
    ["Toplanan veriden istatistiksel sonuç çıkarmak", ["veri"]],
    ["Uygulamaya yapay zekâ özelliği eklemek", ["ai"]],
    ["Projeyi saldırılara ve hatalara karşı otomatik test etmek", ["guvenlik", "qa"]],
    ["Projeyi buluta taşıyıp otomatikleştirmek ya da sensör/donanım bağlamak", ["devops", "gomulu", "oyun"]]] },
  { q: "Hangisini bitirmek seni daha çok tatmin eder?", o: [
    ["Bilgisayarda oynanan bir oyun ya da telefonda çalışan akıcı bir uygulama", ["oyun", "mobil"]],
    ["İnsanların tarayıcıdan severek kullandığı hızlı bir site", ["frontend", "web"]],
    ["Saniyede binlerce isteğe dayanan temiz bir arka uç ve kesintisiz altyapı", ["backend", "devops"]],
    ["Bir soruya veriyle ya da isabetli bir modelle verilmiş net cevap", ["veri", "ai"]],
    ["Kimsenin fark etmediği bir güvenlik açığını ya da kritik hatayı yakalamak", ["guvenlik", "qa"]],
    ["Gerçek dünyada hareket eden gömülü bir cihaz ya da robot kodu", ["gomulu"]]] },
  { q: "Hangi ders ya da konu ilgini daha çok çekiyor?", o: [
    ["Olasılık, istatistik ve veritabanları", ["veri", "backend"]],
    ["Doğrusal cebir, optimizasyon ve makine öğrenmesi", ["ai"]],
    ["Bilgisayar ağları, işletim sistemleri ve bulut sistemleri", ["devops", "guvenlik"]],
    ["Web teknolojileri, kullanıcı arayüzü ve yazılım mimarisi", ["frontend", "web"]],
    ["Yazılım testi, kalite güvence ve nesneye yönelik tasarım", ["qa", "mobil"]],
    ["Bilgisayar grafiği, oyun programlama ve mikroişlemciler", ["oyun", "gomulu"]]] },
  { q: "Bir hatayla karşılaştığında en çok neyi merak edersin?", o: [
    ["Ekranda neyin yanlış göründüğünü ve kullanıcının ne yaşadığını", ["frontend", "mobil"]],
    ["İsteğin sunucuda hangi adımda takıldığını", ["backend", "web"]],
    ["Hatanın hangi koşullarda ve ne sıklıkla tekrarlandığını", ["veri", "qa"]],
    ["Modelin neden yanlış tahmin ettiğini", ["ai"]],
    ["Birinin bu hatayı kötüye kullanıp kullanamayacağını", ["guvenlik"]],
    ["Suçlunun kod mu, sunucu mu, yoksa donanım mı olduğunu", ["devops", "gomulu"]]] },
  { q: "Bir hafta sonunu hangi araçla geçirmek istersin?", o: [
    ["Bir tasarım aracı ve bir React projesiyle", ["frontend", "web"]],
    ["Linux terminali, Docker ve bir bulut hesabıyla", ["devops", "backend"]],
    ["Python, Jupyter ve büyük bir veri setiyle", ["veri", "ai"]],
    ["Unity ya da Unreal oyun motoruyla", ["oyun"]],
    ["Arduino ya da Raspberry Pi ve birkaç sensörle", ["gomulu"]],
    ["Bir güvenlik yarışması (CTF) sorusuyla", ["guvenlik"]]] },
  { q: "Çalışırken seni en çok ne motive eder?", o: [
    ["Yaptığımı hemen görmek ve kullanıcıların tepkisini almak", ["frontend", "mobil", "web"]],
    ["Görünmeyen ama her şeyi ayakta tutan sağlam bir sistem kurmak", ["backend", "devops"]],
    ["Bir sorunun cevabını sayılarla kanıtlamak", ["veri"]],
    ["Bilimin sınırında yeni bir şey denemek", ["ai"]],
    ["Her şeyin kusursuz ve güvenli çalıştığından emin olmak", ["qa", "guvenlik"]],
    ["Eğlenceli, oynanabilir ya da fiziksel bir şey üretmek", ["oyun", "gomulu"]]] },
  { q: "Hangi tür problem seni daha çok çeker?", o: [
    ["Karmaşık bir ekranı sade ve kullanışlı hâle getirmek", ["frontend", "mobil"]],
    ["Milyonlarca kullanıcıya ölçeklenen bir mimari kurmak", ["backend", "devops", "web"]],
    ["Dağınık veriden anlamlı bir sonuç çıkarmak", ["veri"]],
    ["Bir makineye görmeyi, konuşmayı ya da tahmin etmeyi öğretmek", ["ai"]],
    ["Bir saldırganın nasıl düşündüğünü çözmek", ["guvenlik"]],
    ["Kısıtlı bellek ve işlemciyle gerçek zamanlı çalışan kod yazmak", ["gomulu", "oyun"]]] },
  { q: "Hangi ekipte çalışmak istersin?", o: [
    ["Tasarımcılarla yan yana, kullanıcı deneyimi ekibinde", ["frontend", "mobil"]],
    ["Ürünün her yerine dokunan küçük bir girişim ekibinde", ["web"]],
    ["Analist ve araştırmacılarla, veri ve yapay zekâ ekibinde", ["veri", "ai"]],
    ["Altyapıdan ve kesintisiz çalışmadan sorumlu platform ekibinde", ["devops", "backend"]],
    ["Güvenlik operasyon merkezinde ya da saldırı testi ekibinde", ["guvenlik"]],
    ["Bir oyun stüdyosunda ya da robotik laboratuvarında", ["oyun", "gomulu"]]] },
  { q: "Detayla mı, büyük resimle mi uğraşmayı seversin?", o: [
    ["Pikseli pikseline doğru olan bir arayüzle", ["frontend"]],
    ["Her uç durumunun test edildiği bir kodla", ["qa"]],
    ["Parçaların birbirine nasıl bağlandığını gösteren sistem mimarisiyle", ["backend", "devops"]],
    ["Bir eğilimi ortaya koyan genel resim ve grafiklerle", ["veri"]],
    ["Modelin genel başarısı ve nerede yanıldığıyla", ["ai"]],
    ["Bir cihazın ya da oyunun gerçek zamanlı akıcılığıyla", ["gomulu", "oyun", "mobil"]]] },
  { q: "Mezun olduktan beş yıl sonra kendini nerede görmek istersin?", o: [
    ["Milyonların kullandığı bir uygulamanın ön yüzünü geliştirirken", ["frontend", "mobil"]],
    ["Bir ürünü baştan sona kurabilen kıdemli bir geliştirici olarak", ["web", "backend"]],
    ["Şirketin kararlarını veriye dayandıran bir veri uzmanı olarak", ["veri"]],
    ["Yapay zekâ ürünleri geliştiren bir makine öğrenmesi mühendisi olarak", ["ai"]],
    ["Bir kurumun siber güvenliğinden ya da yazılım kalitesinden sorumlu olarak", ["guvenlik", "qa"]],
    ["Savunma, otomotiv ya da oyun sektöründe sistem geliştirirken", ["gomulu", "oyun"]]] },
];

// Ana sayfanın en üstündeki soru kartlarının başlığı.
const HERO = {
  eyebrow: "Bilgisayar mühendisliği ve yakın alanlar",
  pitch: "Yapay zekâ çağında “işsiz mi kalacağım?” sorusuna dedikoduyla değil, araştırmalarla cevap ver. Sana en yakın alanı ve sıradaki adımını iki dakikada öğren."
};

// Meslek seçimi. Bu prototip bilgisayar mühendisliği ve yakın bölümler içindir; diğer bölümler sonra eklenecek.
// "live: true" olan bölümler aynı teknik ilanları kullanır.
const DEPTS = [
  { id: "bm", t: "Bilgisayar mühendisliği", live: true, d: "Yazılımdan donanıma, bilgisayar sistemlerinin tasarımını ve yapımını kapsar." },
  { id: "ym", t: "Yazılım mühendisliği", live: true, d: "Büyük yazılımların tasarımına, geliştirilmesine, testine ve bakımına odaklanır." },
  { id: "bb", t: "Bilgisayar bilimleri, matematik-bilgisayar", live: true, d: "Hesaplamanın kuramsal temellerine, algoritmalara ve matematiksel modellemeye odaklanır." },
  { id: "ybs", t: "Yönetim bilişim sistemleri", live: true, d: "İşletme ile bilişimi birleştirir. İş analizi, kurumsal yazılım, veri analizi ve proje yönetimi bu bölümden açılan yollar arasında." },
  { id: "eem", t: "Elektrik-elektronik mühendisliği", live: true, d: "Elektrik, elektronik ve haberleşme sistemlerini kapsar. Gömülü sistemler, haberleşme, enerji ve otomasyon bu bölümden açılan yollar arasında." },
  { id: "end", t: "Endüstri mühendisliği", live: true, d: "Sistemlerin ve süreçlerin verimli çalışmasını inceler. Üretim planlama, tedarik zinciri, veri analizi ve yöneylem araştırması bu bölümden açılan yollar arasında." },
];
// Bölüm portalı içeriği. Rakam yok: ders içerikleri ve yönelimler genel müfredat bilgisidir,
// ilan sayıları ve büyüme beklentileri sayfada canlı veriden hesaplanır.
// roles: [alan anahtarı, bu bölümden bu mesleğe neden geçilir] — en yaygından en aza.
const DEPT_INFO = {
  bm: {
    about: "Bilgisayar mühendisliği, bir bilgisayar sisteminin her katmanını öğretir: devrelerden işlemciye, işletim sisteminden ağlara ve kullanıcının dokunduğu yazılıma kadar. Mezunlar bu geniş temel sayesinde yazılımın hemen her alanında ve donanıma yakın işlerde çalışabilir.",
    learn: ["Programlama ve veri yapıları", "Algoritmalar ve karmaşıklık", "Bilgisayar mimarisi ve sayısal tasarım", "İşletim sistemleri", "Veritabanı sistemleri", "Bilgisayar ağları", "Yazılım mühendisliği", "Mikroişlemciler ve gömülü sistemler"],
    fits: "Bir sistemin baştan sona nasıl çalıştığını merak eden, hem kod yazmayı hem de makinenin içini anlamayı seven öğrenciler.",
    roles: [["web", "Bölümün en yaygın çıkışı. Programlama, veritabanı ve ağ derslerinin hepsi doğrudan kullanılır."], ["backend", "İşletim sistemleri, ağlar ve veritabanı dersleri büyük sistemlerin temelini oluşturur."], ["ai", "Algoritma, olasılık ve lineer cebir temeli yapay zekâya geçişi kolaylaştırır."], ["gomulu", "Bilgisayar mühendisliğini yazılım bölümlerinden ayıran alan: mimari ve mikroişlemci dersleri burada işe yarar."], ["guvenlik", "Ağ ve işletim sistemi bilgisi siber güvenliğin temelidir."], ["devops", "Sistem ve ağ bilgisi bulut altyapısına doğal bir geçiş sağlar."]],
    diff: "Yazılım mühendisliğine göre donanım ve sistem dersleri daha ağırdır; bilgisayar bilimlerine göre daha uygulamalıdır. Bu yüzden en geniş meslek yelpazesini açan bölümdür.",
    path: [["1–2. sınıf", "Programlama, veri yapıları ve matematik temelini sağlamlaştır. Küçük projelerini GitHub'a koymaya başla."], ["3. sınıf", "Merak ettiğin bir alanı seç (web, veri, gömülü…) ve o alanda bir proje bitir. Yaz stajı için başvur."], ["4. sınıf", "Bitirme projesini ilgi alanında yap. İkinci bir staj ya da yarı zamanlı iş dene."], ["Mezuniyet sonrası", "Giriş seviyesi ilanlara ve yeni mezun programlarına başvur. İlk yıllarda öğrenmeyi bırakma."]],
  },
  ym: {
    about: "Yazılım mühendisliği, büyük yazılımların bir ekip tarafından nasıl tasarlandığını, geliştirildiğini, test edildiğini ve yıllarca nasıl bakımının yapıldığını öğretir. Odak donanım değil; yazılım sürecinin kendisi ve kaliteli ürün çıkarmaktır.",
    learn: ["Nesne yönelimli programlama", "Yazılım gereksinim analizi", "Yazılım mimarisi ve tasarım desenleri", "Yazılım testi ve kalite güvencesi", "Çevik yöntemler ve proje yönetimi", "Veritabanı tasarımı", "Web ve mobil uygulama geliştirme", "Sürüm kontrolü ve sürekli teslim"],
    fits: "İnsanların gerçekten kullandığı ürünler yapmak, ekip içinde çalışmak ve düzenli, sürdürülebilir kod yazmak isteyen öğrenciler.",
    roles: [["web", "Ürün geliştirme bölümün ana çıkışıdır; derslerin çoğu doğrudan bu işi hedefler."], ["frontend", "Kullanıcı arayüzü ve deneyimi dersleri bu mesleğe hazırlar."], ["mobil", "Mobil uygulama dersleri ve proje deneyimi bu alana kapı açar."], ["qa", "Test ve kalite güvencesi dersleri doğrudan bu mesleği anlatır."], ["backend", "Mimari ve tasarım desenleri dersleri arka uç sistemlerde işe yarar."], ["devops", "Sürekli teslim ve süreç bilgisi, yazılımı canlıya taşıyan ekiplerde aranır."]],
    diff: "Bilgisayar mühendisliğine göre donanım dersleri azdır; yerine yazılım süreci, test, mimari ve proje yönetimi dersleri gelir. Ürün ekiplerine en hızlı uyum sağlayan bölümlerden biridir.",
    path: [["1–2. sınıf", "Bir programlama dilinde rahatla, nesne yönelimli tasarımı öğren. Küçük bir uygulamayı baştan sona bitir."], ["3. sınıf", "Ekip projelerinde Git, test ve kod incelemesiyle çalışmayı alışkanlık hâline getir. Yaz stajı için başvur."], ["4. sınıf", "Bitirme projeni gerçek kullanıcısı olan bir ürün gibi yap: gereksinim, test ve dağıtımıyla."], ["Mezuniyet sonrası", "Ürün şirketlerinin yeni mezun ilanlarına başvur. Portfolyondaki bitmiş projeler en güçlü kanıtın olur."]],
  },
  bb: {
    about: "Bilgisayar bilimleri ve matematik-bilgisayar bölümleri, hesaplamanın kuramsal temellerini öğretir: bir problemin neden çözülebildiğini, ne kadar hızlı çözülebileceğini ve matematiksel olarak nasıl modelleneceğini. Güçlü bir matematik altyapısıyla zor problemlere yaklaşmayı kazandırır.",
    learn: ["Ayrık matematik", "Algoritmalar ve karmaşıklık kuramı", "Hesaplama kuramı ve otomatlar", "Lineer cebir, olasılık ve istatistik", "Sayısal yöntemler", "Programlama dilleri", "Veri yapıları", "Optimizasyon"],
    fits: "Matematikten keyif alan, bir şeyin yalnızca çalışmasıyla değil neden çalıştığıyla da ilgilenen öğrenciler.",
    roles: [["ai", "Olasılık, lineer cebir ve optimizasyon yapay zekâ ve makine öğrenmesinin dilidir."], ["veri", "İstatistik ve modelleme becerisi veri biliminde doğrudan kullanılır."], ["backend", "Algoritma ve karmaşıklık bilgisi hızlı ve ölçeklenebilir sistemler kurmayı sağlar."], ["guvenlik", "Kriptografinin temelinde sayı kuramı ve ayrık matematik vardır."], ["oyun", "Grafik ve fizik motorları yoğun matematik ister."], ["web", "Güçlü programlama temeliyle genel yazılım geliştirmeye de geçilebilir."]],
    diff: "Mühendislik bölümlerine göre daha kuramsaldır, daha az proje ve donanım dersi içerir. Araştırmaya ve yüksek lisansa geçiş için en sağlam temeli verir; sektöre girerken proje deneyimini kendin tamamlaman gerekir.",
    path: [["1–2. sınıf", "Matematik derslerini ihmal etme; bir programlama dilini de yanında iyi öğren."], ["3. sınıf", "Kuram bilgini kodda göster: algoritma yarışmaları, veri analizi ya da makine öğrenmesi projeleri dene."], ["4. sınıf", "Araştırma ilgin varsa bir hocayla proje yap; sektörü düşünüyorsan staj ve portfolyo üzerine yoğunlaş."], ["Mezuniyet sonrası", "Veri, yapay zekâ ve algoritma ağırlıklı ilanlara başvur ya da yüksek lisansla derinleş."]],
  },
  ybs: {
    about: "Yönetim bilişim sistemleri, işletmeyle teknolojiyi birleştirir. Bir şirketin nasıl çalıştığını anlar ve onu yazılımla nasıl daha iyi çalıştırabileceğini tasarlarsın. Mezunlar teknik ekiplerle iş birimleri arasında köprü kurar.",
    learn: ["Programlama temelleri", "Veritabanı yönetimi ve SQL", "Sistem analizi ve tasarımı", "İş süreçleri ve kurumsal yazılımlar (ERP)", "Veri analizi ve iş zekâsı", "Bilişim projeleri yönetimi", "İşletme, muhasebe ve pazarlama temelleri", "E-ticaret ve dijital dönüşüm"],
    fits: "Teknolojiyi seven ama yalnızca kod yazmakla yetinmeyip bir işin neden ve nasıl yapıldığını da merak eden öğrenciler.",
    roles: [["veri", "İş zekâsı ve veri analizi dersleri, veri analisti rollerine doğrudan hazırlar."], ["web", "Programlama ve veritabanı temeliyle kurumsal uygulamalar geliştirilebilir."], ["qa", "İş gereksinimlerini bilen biri, yazılımın doğru şeyi yapıp yapmadığını iyi test eder."], ["frontend", "Kullanıcının ihtiyacını anlamak, arayüz tasarımında büyük avantajdır."]],
    diff: "Bilgisayar ve yazılım mühendisliğine göre daha az teknik derin ders, daha çok işletme dersi içerir. İş analisti, ERP danışmanı ve ürün yöneticisi gibi teknik olmayan ama teknolojiyle iç içe işlere de açılır; bu işler ilan verimizde ayrı bir alan olarak yer almıyor.",
    path: [["1–2. sınıf", "SQL ve bir programlama dilini iyi öğren; işletme derslerini teknolojiyle bağlayarak düşün."], ["3. sınıf", "Bir veri analizi ya da kurumsal yazılım projesi yap. Staj için hem yazılım hem iş analizi ilanlarına bak."], ["4. sınıf", "Teknik mi yoksa iş tarafı mı sana daha yakın, staj deneyiminle karar ver."], ["Mezuniyet sonrası", "Veri analisti, iş analisti, ERP danışmanı ya da yazılım geliştirici ilanlarına başvurabilirsin."]],
  },
  eem: {
    about: "Elektrik-elektronik mühendisliği, elektrik, elektronik ve haberleşme sistemlerini öğretir. Devrelerden işlemcilere, sinyallerden kontrol sistemlerine uzanan bu temel, yazılımın donanımla buluştuğu alanlarda güçlü bir avantaj sağlar.",
    learn: ["Devre analizi", "Analog ve sayısal elektronik", "Sinyaller ve sistemler", "Mikroişlemciler ve mikrodenetleyiciler", "Kontrol sistemleri", "Haberleşme sistemleri", "Elektromanyetik alanlar", "Güç sistemleri"],
    fits: "Fiziksel dünyada çalışan şeyler yapmayı, devre kurmayı ve donanımı programlamayı seven öğrenciler.",
    roles: [["gomulu", "Mikrodenetleyici ve elektronik bilgisi gömülü sistemler ve robotiğin tam merkezindedir."], ["ai", "Sinyal işleme ve kontrol kuramı makine öğrenmesiyle güçlü bağlar taşır."], ["veri", "Sinyal ve ölçüm verisiyle çalışma alışkanlığı veri analizine taşınabilir."], ["guvenlik", "Haberleşme ve ağ bilgisi, özellikle donanım ve ağ güvenliğinde işe yarar."]],
    diff: "Yazılım bölümlerine göre programlama dersleri azdır ama donanım bilgisi derindir. Yazılıma geçmek isteyenler programlamayı kendileri güçlendirmelidir; gömülü sistemlerde ise rakipsiz bir temel verir.",
    path: [["1–2. sınıf", "Devre ve elektronik temelinin yanında C ve Python öğren."], ["3. sınıf", "Arduino ya da benzeri bir kartla gerçek bir gömülü proje yap. Staj için savunma, otomotiv ve elektronik şirketlerine bak."], ["4. sınıf", "Bitirme projende donanım ile yazılımı birleştir."], ["Mezuniyet sonrası", "Gömülü yazılım, robotik ve otomasyon ilanlarına başvur."]],
  },
  end: {
    about: "Endüstri mühendisliği, sistemlerin ve süreçlerin en verimli şekilde çalışmasını inceler: bir fabrikanın üretimi, bir şirketin tedarik zinciri ya da bir hastanenin randevu sistemi. Bu iş giderek daha çok veriyle ve yazılımla yapılıyor.",
    learn: ["Yöneylem araştırması ve optimizasyon", "Olasılık ve istatistik", "Üretim planlama ve kontrol", "Tedarik zinciri yönetimi", "Benzetim (simülasyon)", "Kalite yönetimi", "İş etüdü ve ergonomi", "Programlama ve veri analizi"],
    fits: "Bir işi daha hızlı, daha ucuz ve daha akıllı yapmanın yolunu arayan, sayılarla düşünmeyi seven öğrenciler.",
    roles: [["veri", "İstatistik, optimizasyon ve modelleme dersleri veri biliminin en doğal hazırlığıdır."], ["ai", "Optimizasyon ve tahmin modelleri makine öğrenmesine köprü kurar."], ["qa", "Kalite yönetimi kültürü yazılım testine iyi taşınır."], ["web", "Programlamayı güçlendirenler süreç yazılımları geliştirebilir."]],
    diff: "Yazılım bölümlerine göre programlama dersleri azdır; güçlü yanı istatistik, optimizasyon ve süreç bilgisidir. Veri analisti ve planlama uzmanı gibi işlerde öne çıkar.",
    path: [["1–2. sınıf", "İstatistik derslerini sağlam geç; Python ya da R ile veri analizi öğren."], ["3. sınıf", "Gerçek bir süreç verisiyle (üretim, lojistik) analiz projesi yap. Staj için planlama ve veri ekiplerine başvur."], ["4. sınıf", "Bitirme projende optimizasyon ya da tahmin modeli kur."], ["Mezuniyet sonrası", "Veri analisti, iş zekâsı ve planlama uzmanı ilanlarına başvur."]],
  },
};
// Her meslek bir ilan alanına bağlıdır. "bls": ABD Çalışma İstatistikleri Bürosu, 2025-35 projeksiyonu ve Mayıs 2025 medyan yıllık ücret.
// ABD verisidir; Türkiye'yi göstermez. Birebir karşılığı olmayan meslekte en yakın BLS mesleği yazılır ve "near" notu düşülür.
const BLS_ALL = 3; // bütün mesleklerin ortalama büyümesi, 2025-35
const BLS = "https://www.bls.gov/ooh/";
const ROLES = {
  web: { t: "Full-Stack ve yazılım geliştirici", e: "Genel yazılım mühendisliği, ürün geliştirme", d: "İnsanların her gün kullandığı uygulamaların hem ön hem arka tarafını kurar. Bilgisayar mühendisliği mezunlarının en sık girdiği yol.",
    detail: "Bir fikri uçtan uca çalışan ürüne dönüştürürsün: arayüzden gelen isteği karşılar, veritabanına yazar, hata yönetimini ve testini kurarsın. Girişimlerde ve ürün ekiplerinde en çok aranan esnek profildir. Veri yapıları, veritabanı tasarımı ve HTTP/API mantığı günlük işin temelidir.",
    story: { who: "Mert · 3. yıl Full-Stack Geliştirici", path: "Üniversitede küçük bir öğrenci kulübü sitesiyle başladı; ilk stajında React + Python FastAPI ile dahili bir panel yazdı.", day: "Sabah ürün ekibiyle yeni özelliğin veri modelini netleştiriyor, öğleden sonra API uç noktasını ve arayüz bileşenini birlikte yayına alıyor. En çok sevdiği kısım, yazdığı kodun aynı gün gerçek kullanıcıların ekranında çalışması." },
    bls: { n: "Yazılım geliştiriciler", g: 10, pay: 135980, u: BLS + "computer-and-information-technology/software-developers.htm" } },
  backend: { t: "Backend ve sistem mühendisi", e: "API, mikroservis, dağıtık sistemler", d: "Veritabanı, iş mantığı ve yüksek trafikli sunucu servislerini tasarlar; ölçeklenebilirlik ve hızdan sorumludur.",
    detail: "Kullanıcının görmediği ama sistemin ayakta kalmasını sağlayan motoru kurarsın: ödeme akışları, kuyruklar (Kafka), önbellekleme (Redis), veritabanı sorgu optimizasyonu ve eşzamanlılık. İşletim sistemleri, bilgisayar ağları ve veritabanı dersleri burada doğrudan parlar.",
    story: { who: "Selin · 4. yıl Backend Mühendisi", path: "3. sınıfta C ve Java ödevlerini severken bir e-ticaret şirketinde staj yaptı; kampanya gecesi çöken bir servisi hızlandırınca backend'e tutuldu.", day: "Günü çoğunlukla Go ve PostgreSQL üzerinde yavaş sorguları profilleyerek, servisler arası hata toleransını artırarak ve mimari tasarım dokümanı inceleyerek geçiyor." },
    bls: { n: "Yazılım geliştiriciler", g: 10, pay: 135980, u: BLS + "computer-and-information-technology/software-developers.htm", near: "BLS'de ayrı değil; yazılım geliştiricilerle birlikte sayılıyor." } },
  frontend: { t: "Frontend ve arayüz geliştirici", e: "React, TypeScript, web performansı", d: "Tarayıcıda çalışan etkileşimli arayüzleri, tasarım sistemlerini ve erişilebilir kullanıcı deneyimini kodlar.",
    detail: "Tasarımı hızlı, erişilebilir ve hatasız etkileşime dönüştürürsün. Modern frontend sadece renk/kutu yerleştirmek değildir: durum yönetimi, tarayıcı performansı, TypeScript tip güvenliği, bileşen mimarisi ve gerçek zamanlı veri akışı mühendisliğidir.",
    story: { who: "Ece · 2. yıl Frontend Geliştirici", path: "Kendi portföy sitesini yaparken CSS ve JavaScript'te kayboldu; açık kaynak bir bileşen kütüphanesine 3 küçük düzeltme gönderip ilk işini aldı.", day: "Tasarımcıyla etkileşim detaylarını konuşuyor, TypeScript ve React ile karmaşık bir veri tablosunun açılış hızını 2 saniyeden 200 milisaniyeye düşürüyor." },
    bls: { n: "Web geliştiriciler ve dijital tasarımcılar", g: 5, pay: 99520, u: BLS + "computer-and-information-technology/web-developers.htm" } },
  veri: { t: "Veri bilimci, veri mühendisi", e: "Analiz, veri hatları, istatistik", d: "Verinin içindeki cevabı bulur ya da o veriyi taşıyan sistemleri kurar.",
    detail: "İki ana kolu vardır: Veri mühendisleri ham veriyi temizleyip güvenilir boru hatlarıyla (SQL, Spark, Airflow, dbt) taşır; veri bilimciler ise bu veriden istatistik, A/B testi ve tahmin modelleriyle karar üretir. Olasılık, istatistik ve SQL bu alanın belkemiğidir.",
    story: { who: "Kerem · 3. yıl Veri Mühendisi", path: "İstatistik dersinde açık spor verilerini Python ve SQL ile analiz edip blog yazdı; ilk işinde veri ambarı ekibine girdi.", day: "Sabah gece çalışan Airflow veri akışlarının sağlığını kontrol ediyor, ardından ürün ekibinin A/B testi için temiz ve güvenilir metrik tabloları kuruyor." },
    bls: { n: "Veri bilimciler", g: 35, pay: 120230, u: BLS + "math/data-scientists.htm" } },
  ai: { t: "Yapay zekâ, makine öğrenmesi mühendisi", e: "Model eğitimi, LLM, bilgisayarlı görü", d: "Modelleri eğitir, değerlendirir ve ürünlere yerleştirir.",
    detail: "Yalnızca hazır API çağırmak değil; veri kalitesi, model eğitimi/ince ayarı (PyTorch), değerlendirme metrikleri (evals), RAG mimarileri ve modelin düşük gecikmeyle canlıda çalışmasıyla uğraşırsın. Doğrusal cebir, olasılık ve güçlü yazılım mühendisliği birlikte gerekir.",
    story: { who: "Selin · 3. yıl ML Mühendisi", path: "Bitirme projesinde Türkçe metin sınıflandırma modeli eğitti; sonuçları açık veriyle kıyaslayıp GitHub'da paylaştıktan sonra AI ekibine katıldı.", day: "Bir modelin neden belirli Türkçe sorularda halüsinasyon ürettiğini ölçmek için değerlendirme seti kuruyor, ardından veri setini temizleyip yeni deneyi GPU kümesinde başlatıyor." },
    bls: { n: "Bilgisayar ve bilişim araştırmacıları", g: 22, pay: 140300, u: BLS + "computer-and-information-technology/computer-and-information-research-scientists.htm",
      near: "BLS'de ayrı bir meslek değil; en yakını bu. Giriş için genellikle yüksek lisans isteniyor." } },
  guvenlik: { t: "Siber güvenlik uzmanı", e: "Savunma, sızma testi, olay müdahalesi", d: "Sistemleri saldırılara karşı korur, açıkları saldırganlardan önce bulur.",
    detail: "Saldırı (sızma testi, uygulama güvenliği) ve savunma (SOC, olay müdahalesi, bulut güvenliği, kimlik yönetimi) olarak ikiye ayrılır. Bir sistemin normalde nasıl çalıştığını çok iyi bilmeden nasıl kırılacağını göremezsin; Linux, ağlar ve kod okuma kritik önem taşır.",
    story: { who: "Burak · 4. yıl Uygulama Güvenliği Mühendisi", path: "Üniversitede CTF yarışmalarına katılarak başladı; izinli bug bounty programlarında bulduğu iki açıkla dikkat çekti.", day: "Yeni açılacak bir ödeme API'sinin tehdit modellemesini yapıyor, geliştiricilerle birlikte yetkilendirme açıklarını kod yayına çıkmadan kapatıyor." },
    bls: { n: "Bilgi güvenliği analistleri", g: 21, pay: 129180, u: BLS + "computer-and-information-technology/information-security-analysts.htm" } },
  devops: { t: "DevOps, SRE ve bulut mühendisi", e: "Altyapı, otomasyon, güvenilirlik", d: "Yazılımın kesintisiz çalışmasını, kurulmasını ve ölçeklenmesini sağlar.",
    detail: "Kodun geliştiricinin bilgisayarından milyonlarca kullanıcının önüne güvenli, otomatik ve kesintisiz ulaşmasını sağlarsın. Linux, Docker, Kubernetes, Terraform, CI/CD ve izleme araçları (Prometheus/Grafana) günlük araç kutundur.",
    story: { who: "Can · 3. yıl Site Reliability Engineer (SRE)", path: "Evdeki eski bilgisayara Linux kurup kendi servislerini barındırmayla başladı; stajda ekibin elle yaptığı dağıtımları otomatikleştirdi.", day: "Sabah gecikme alarmlarını inceliyor, öğleden sonra Terraform ile yeni bir test ortamını tek komutla ayağa kalkacak hale getiriyor." },
    bls: { n: "Bilgisayar ağı mimarları", g: 8, pay: 134050, u: BLS + "computer-and-information-technology/computer-network-architects.htm",
      near: "BLS'de ayrı bir meslek değil; en yakını bu. Klasik ağ ve sistem yöneticiliği ise aynı dönemde %4 küçülüyor." } },
  mobil: { t: "Mobil uygulama geliştirici", e: "iOS, Android, Flutter, React Native", d: "Telefon ve tabletler için yerel ya da çapraz platform uygulamalar geliştirir.",
    detail: "Sınırlı pil, değişken internet ve dokunmatik ekran kısıtları altında akıcı, çevrimdışı çalışabilen uygulamalar yazarsın. Swift (iOS), Kotlin (Android) veya Flutter/React Native ile çalışır, mağaza yayın süreçlerini ve cihaz performansını yönetirsin.",
    story: { who: "Zeynep · 2. yıl iOS Geliştirici", path: "Kampüs yemekhane ve ring saatlerini gösteren küçük bir Swift uygulaması yazıp arkadaşlarıyla paylaştı; ilk mülakatında doğrudan bu kodu anlattı.", day: "Uygulamanın açılış animasyonunu 60 fps'de akıcı tutmak için bellek profili çıkarıyor ve çevrimdışı önbellek senkronizasyonunu geliştiriyor." },
    bls: { n: "Yazılım geliştiriciler", g: 10, pay: 135980, u: BLS + "computer-and-information-technology/software-developers.htm", near: "BLS'de ayrı değil; yazılım geliştiricilerle birlikte sayılıyor." } },
  oyun: { t: "Oyun ve grafik geliştirici", e: "Unity, Unreal Engine, C++, 3B grafik", d: "Oyunların motorunu, fiziğini, grafiğini ve oynanışını kodlar. Türkiye'de mobil ve PC oyun stüdyoları güçlüdür.",
    detail: "Oynanış mekanikleri, fizik, yapay zekâ, shader/grafik programlama ve performans optimizasyonu üzerine çalışırsın. Türkiye'de mobil oyun stüdyolarında C#/Unity, büyük PC/konsol projelerinde ise C++/Unreal Engine öne çıkar; lineer cebir ve 3B matematik her gün kullanılır.",
    story: { who: "Arda · 3. yıl Oyun Programcısı", path: "48 saatlik game jam'lere katılarak 5 küçük oyun bitirdi; oynanabilir prototiplerini portföyüne koyunca bir İstanbul oyun stüdyosuna girdi.", day: "Oyun tasarımcısıyla yeni bir bölüm mekaniğini prototipliyor, ardından düşük seviye telefonlarda kare hızını (FPS) sabit tutmak için çizim çağrılarını azaltıyor." },
    bls: { n: "Yazılım geliştiriciler", g: 10, pay: 135980, u: BLS + "computer-and-information-technology/software-developers.htm", near: "BLS'de ayrı değil; yazılım geliştiricilerle birlikte sayılıyor." } },
  qa: { t: "Test otomasyonu ve QA mühendisi", e: "SDET, otomatik test, yazılım kalitesi", d: "Yazılımın her sürümde hatasız çalışmasını sağlayan otomatik test altyapılarını yazar ve kaliteyi güvenceye alır.",
    detail: "Elle tıklamak değil, yazılımı test eden yazılımlar yazmaktır. Playwright, Cypress, Selenium, API ve yük testlerini CI/CD hattına bağlayarak her kod değişikliğinde olası kırılmaları saniyeler içinde yakalarsın; sektöre sağlam bir giriş kapısıdır.",
    story: { who: "Elif · 2. yıl Test Otomasyonu Mühendisi (SDET)", path: "Python ile web otomasyon betikleri yazarak başladı; ilk işinde manuel 2 gün süren regresyon testlerini 12 dakikalık otomatik pakete indirdi.", day: "Yeni ödeme akışının uçtan uca Playwright testlerini yazıyor ve geliştiricilerle birlikte kenar durum hatalarını canlıya çıkmadan yakalıyor." },
    bls: { n: "Yazılım kalite güvence analistleri ve test uzmanları", g: 6, pay: 104300, u: BLS + "computer-and-information-technology/software-developers.htm", near: "BLS bu grubu yazılım geliştiricilerle aynı sayfada, ayrı satırda veriyor." } },
  gomulu: { t: "Gömülü sistemler ve robotik mühendisi", e: "Firmware, C/C++, otonomi, donanım yazılımı", d: "Mikrodenetleyiciler, robotlar, otonom araçlar ve uydu/havacılık sistemleri için düşük seviyeli yazılım geliştirir.",
    detail: "Kodunun fiziksel dünyada bir motoru, sensörü ya da robot kolunu milisaniye hassasiyetle yönettiği alandır. C, C++, Rust, gerçek zamanlı işletim sistemleri (RTOS), haberleşme protokolleri ve donanım-yazılım arayüzü merkezdedir.",
    story: { who: "Emre · 4. yıl Gömülü Yazılım Mühendisi", path: "Üniversitenin roket/İHA takımında STM32 uçuş kartının C++ yazılımını yazarak gerçek donanım tecrübesi kazandı.", day: "Masasında osiloskop ve sensör kartıyla bir haberleşme gecikmesini ayıklıyor, ardından RTOS görev zamanlamasını optimize edip saha testine hazırlıyor." },
    bls: { n: "Bilgisayar donanım mühendisleri", g: 9, pay: 161740, u: BLS + "architecture-and-engineering/computer-hardware-engineers.htm", near: "BLS'de gömülü yazılım ayrı değil; en yakın kategori donanım mühendisliği." } },
};
const WEF = { u: "https://www.weforum.org/stories/2025/01/future-of-jobs-report-2025-the-fastest-growing-and-declining-jobs/",
  t: "Dünya Ekonomik Forumu'nun 2025 raporunda yüzde olarak en hızlı büyüyen meslekler büyük veri uzmanları, fintek mühendisleri ve yapay zekâ ve makine öğrenmesi uzmanları." };

// Açılıştan sonraki "sorun" bölümü. Rakamlar FACTS'ten gelir, kaynaksız rakam eklemeyin.
const PROBLEM = { h: "İş var, yol belirsiz", facts: ["emin", "bitIs", "bitSure", "bitUyum"],
  text: "Bilişim mezunları ilk işi lisans ortalamasından (14,2 ay) daha çabuk, 11,4 ayda buluyor. Yine de her on mezundan dördü alanıyla uyumlu bir işte değil ve öğrencilerin yarısına yakını mezuniyetten sonraki 6 ayda iş bulabileceğinden emin değil. Eksik olan iş değil, yön." };

// Nasıl çalışır: üç adım.
const HOW = [
  { t: "Mesleğini seç", d: "Bilgisayar mühendisliğinden açılan on bir uzmanlık alanından birini seç. Kararsızsan hepsini yan yana karşılaştır." },
  { t: "Bildiklerini işaretle", d: "Derste görüp küçük bir şey yapabildiğin becerileri seç. Hesap yok, seçimlerin cihazından çıkmaz." },
  { t: "Tek bir adım al", d: "O mesleğe yakınlığını en çok artıracak beceriyi ve onu bir saatte denemenin yolunu söyleriz." },
];

// Alternatiflerle karşılaştırma. Rakiplerle ilgili yalnızca genel, doğrulanabilir şeyler yazın.
const COMPARE = {
  cols: ["Gerçek ilan verisi", "Sana özel", "Ne öğreneceğini söyler", "Kaynağını gösterir"],
  rows: [
    { n: "İlan siteleri", e: "Kariyer.net, LinkedIn ilan listesi", v: [1, 0, 0, 1], note: "İlanları tek tek gösterir, bir alanın bütününü özetlemez." },
    { n: "CV ve ilan eşleştiriciler", e: "LinkedIn Skills Match, Youthall AI CV analizi", v: [1, 1, 1, 0], note: "Çoğu tek bir ilana ya da CV'ye bakar; çoğu hesap ya da ücretli üyelik ister, yöntemini açmaz. Skadi bir alanın bütün ilanlarına bakar, hesap istemez." },
    { n: "Yol haritaları", e: "roadmap.sh gibi", v: [0, 0, 1, 1], note: "Temel liste herkese aynıdır, piyasadaki talebe göre değişmez." },
    { n: "Sohbet botuna sormak", e: "Genel amaçlı yapay zekâ", v: [0, 1, 1, 0], note: "Cevap her seferinde değişebilir, hangi veriye dayandığı belli değildir." },
    { n: "Kariyer merkezi, danışman", e: "Üniversite birimleri", v: [0, 1, 1, 0], note: "Değerli ama randevu ister, herkese yetişemez." },
    { n: "Skadi", e: "Bu proje", v: [1, 1, 1, 1], note: "Açık ilanlardan hesaplar, sana özel tek bir adım önerir, yöntemini ve sınırlarını açıkça yazar.", us: true },
  ],
};
const QUESTIONS = [
  { id: "is", scene: "is", tab: "Mezun olunca", show: ["sans", "kamu", "yz"], q: "Mezun olunca beni ne bekliyor?", punch: "Bir kapı kapalı diye koridor bitmiyor.", text: "İstihdam, bekleme süresi, yapay zekânın etkisi ve yurt dışı. Gerçek rakamlarla.",
    parts: [["sans", "İş bulabilecek miyim?"], ["sure", "Ne kadar beklerim?"], ["uyum", "Kendi alanımda mı çalışırım?"], ["kamu", "Özel sektör mü, kamu mu?"], ["geri", "Herkes benden ileride mi?"], ["yz", "Yapay zekâ işimi alacak mı?"], ["yurtdisi", "Yurt dışında şansım var mı?"]] },
  { id: "yol", scene: "alan", tab: "Nereden başlamalı?", q: "Nereden başlamalıyım?", punch: "Bugün seçtiğin yol, ömür boyu seçtiğin yol değil.", text: "Alanların ve teknolojilerin karşılaştırması. Topladığımız iş ilanlarından hesaplandı.",
    parts: [["alan", "Hangi alan bana göre?"], ["ders", "Derslerim yeterli mi?"], ["teknoloji", "Hangi teknolojiyle başlamalıyım?"], ["kararsiz", "Kararsızım, ne yapmalıyım?"], ["proje", "Kendi projemi geliştirmeli miyim?"], ["staj", "Staj ve yeni mezun ilanları ne istiyor?"]] },
  { id: "gundem", scene: "yz", tab: "Gelişmeler", q: "Yazılım dünyasında neler oluyor?", punch: "Geçmiş veriler, araştırmalar, lider röportajları ve her gün güncellenen akış. Her biri kaynağıyla.", text: "",
    parts: [["kime", "Herkes farklı şey söylüyor, hangisi doğru?"], ["arastirma", "Araştırmalar ne diyor?"], ["rakam", "Rakamlarla yapay zekâ"], ["paylasim", "Uzmanlar ne diyor?"], ["haber", "Son haberler"]] },
];

// Soruların altındaki "Kendine bak" bölümü ve menüsü. Şimdilik yalnızca "psy: true" olanlar görünür; diğerleri sayfa olarak açık kalır.
// Beceri tanıma doğruluk kontrolü (ayrıntı: data/kontrol.md). Kurallar düzeltilmeden önceki ölçüm.
// 40 ilanlık tabakalı doğrulama, güncel 11 alanlı sınıflandırma (data/kontrol.md). Etiketleyen: Claude, tek etiketleyici.
const CHECK40 = { n: 40, field: 38, p: 96.6, r: 97.4, kappa: "0,945" };
const CHECK = { date: "19.12.2026", n: 30, tr: 10, skills: 168, right: 161, fields: 26,
  by: "Her eşleşme, ilan metninde geçtiği cümleyle birlikte okunarak değerlendirildi." };

const TOOLS = [
  { go: "ilgi", psy: true, t: "Nelere ilgin var?", d: "Henüz pek bir şey bilmiyorsan buradan başla. 12 kısa soruyla merak ettiğin şeyleri 11 meslek alanıyla eşleştir. Puan ya da yüzde yok.", cta: "Teste başla" },
  { go: "endeks", t: "Bildiklerimi ilanlarla karşılaştır", d: "Bildiğin becerileri seç. Hangi alana ne kadar yakın olduğunu ve önce neyi öğrenmenin en çok işe yarayacağını gör.", cta: "Karşılaştır" },
  { go: "endeks", t: "Beceri Sihirbazı", d: "Bildiklerini işaretle, hangi alana ne kadar yakın olduğun anında değişsin. Piyasanın istediği beceriler, alanlar ve yeni mezun ilanları tek sayfada.", cta: "Sihirbazı aç" },
  { go: "turkiye", t: "Türkiye'deki açık ilanlar", d: "Türkiye'de şu an açık olan teknik ilanlar, istedikleri becerilerle birlikte. Yeni mezuna açık olanlar işaretli.", cta: "İlanlara bak" },
  { go: "kaygi", psy: true, t: "Kaygını adım adım ele al", d: "Seni en çok kaygılandıran cümleye dokun, kısa ve kaynaklı bir cevap oku, istersen bir saatlik bir deneme seç.", cta: "Başla" },
  { go: "nasil", t: "Veri nereden geliyor?", d: "İlanların kaynağı, hesabın nasıl yapıldığı, doğruluk kontrolü ve bilmediklerimiz.", cta: "Yöntemi oku" },
];

// Gelişmeler bölümü. Haberi kaynağından okuyup kendi cümlenizle yazın, NEWS_DATE'i de güncelleyin.
const NEWS_DATE = "2026-12-19";
const NEWS = [
  { d: "2026-12-03", t: "WEF: 2032'ye kadar net 89 milyon yeni iş", x: "Dünya Ekonomik Forumu'nun Future of Jobs 2027 raporuna göre 2032'ye kadar 217 milyon iş doğacak, 128 milyonu yer değiştirecek. Yapay zekâ tek başına 19 milyon iş yaratıp 18 milyonunu ortadan kaldıracak.", w: "Temel becerilerin %40'ı değişecek ve her 100 çalışandan 64'ü eğitime ihtiyaç duyacak. Öğrenmeyi sürdürmek en sağlam yol.", s: "World Economic Forum", u: "https://www.weforum.org/media/future-of-jobs-report-2027-89-million-net-new-jobs-2032" },
  { d: "2026-10-28", t: "GitHub'da rekor yıl", x: "Geliştiriciler son 12 ayda GitHub'a 17,9 milyar kez kod gönderdi. Bu, 2024 ve 2025'in toplamından fazla.", w: "TypeScript birinciliğini korudu, en hızlı büyüyen büyük dil Rust oldu.", s: "GitHub Octoverse", u: "https://blog.github.com/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/" },
  { d: "2026-10-14", t: "Linux, yapay zekâ kullanımını bildirme zorunluluğunu kaldırıyor", x: "Çekirdek geliştiricileri, koda yardımcı olan aracı belirten etiketi bırakma kararı aldı. Linus Torvalds araca değil, gönderenin kodunu anlayıp anlamadığına bakıyor.", w: "Yapay zekâyla yazmak sorun değil, yazdığını açıklayamamak sorun.", s: "The Register", u: "https://www.theregister.com/ai-and-ml/2026/10/14/linux-kernel-devs-drop-obligatory-confession-of-ai-tool-usage/5303140" },
];
// Birden çok araştırmayı geçmişten geleceğe bir araya getiren özet tablo. Her satır kaynağından doğrulandı.
const STUDIES = [
  { era: "Geçmiş → Bugün", y: "2019 → 2026", org: "SignalFire State of Talent", scope: "Büyük teknoloji ve girişimler", find: "Büyük teknoloji şirketlerinde yeni mezun alımı 2019'a göre %65, erken aşama girişimlerde %76 azaldı.", u: "https://www.signalfire.com/blog/signalfire-state-of-talent-report-2026" },
  { era: "Gelecek", y: "2027 → 2032", org: "WEF Future of Jobs 2027", scope: "1.500+ işveren, 55 ekonomi", find: "2032'ye kadar 217 milyon iş doğacak, 128 milyonu yer değiştirecek: net 89 milyon. Temel becerilerin %40'ı değişecek; 100 çalışandan 64'ü eğitime ihtiyaç duyacak.", u: "https://www.weforum.org/publications/the-future-of-jobs-report-2027" },
  { era: "Geçmiş → Bugün", y: "2022 → 2025", org: "TÜİK Yükseköğretim İstihdam", scope: "Türkiye lisans mezunları", find: "Lisans kayıtlı istihdamı %75,1'den %73,9'a geriledi; bilişimde %76,7 ve ilk iş süresi 11,4 ay.", u: ALO },
  { era: "Geçmiş → Bugün", y: "2025", org: "Youthall Gençlik Raporu", scope: "2.763 üniversite öğrencisi", find: "Mezuniyetten sonra 6 ay içinde iş bulabileceğine inanan öğrenciler %41,8'de kaldı ve geçen yıla göre düştü; %46,6'sı emin değil.", u: "https://www.youthall.com/en/company/blog/detail/genclerin-beklenti-ve-yonelimleri-arastirma-raporu-2025-yayinda" },
  { era: "Bugün", y: "2025", org: "OECD Education at a Glance", scope: "OECD ülkeleri, 18–24 yaş", find: "Türkiye'de ne eğitimde ne istihdamda olan gençler %31,3 (OECD ortalaması %14,1). Üniversite mezunu istihdamı %75,4.", u: "https://bianet.org/haber/turkeys-neet-rate-more-than-twice-oecd-average-report-reveals-311542" },
  { era: "Bugün", y: "2025", org: "TÜBİSAD BİT Raporu", scope: "Türkiye bilişim sektörü", find: "Sektör 2,13 trilyon TL'ye, istihdam %17 artışla 289 bine ulaştı; yazılım %124 büyüdü.", u: "https://www.haberturk.com/turkiyenin-teknoloji-sektoru-2-1-trilyon-tlye-ulasti-tubisad-bit-2025-raporunu-yayinladi-3890416-teknoloji" },
  { era: "Bugün", y: "2026", org: "ManpowerGroup Yetenek Açığı", scope: "39.063 işveren, 41 ülke", find: "İşverenlerin %72'si aradığı yeteneği bulamıyor. En zor bulunan ilk beceri yapay zekâ.", u: "https://investor.manpowergroup.com/node/68796" },
  { era: "Bugün", y: "2026", org: "Deloitte Gen Z Anketi", scope: "22.500+ genç, 44 ülke", find: "Z kuşağının %72'si kariyer tavsiyesini yapay zekâdan alıyor; %20'si kurumunda giriş rollerinin azaldığını söylüyor.", u: "https://www.deloitte.com/global/en/about/press-room/deloitte-2026-gen-z-and-millennial-survey.html" },
  { era: "Bugün", y: "2026", org: "Stanford (Brynjolfsson)", scope: "ABD istihdam verisi, 22–25 yaş", find: "Yapay zekâdan en çok etkilenen mesleklerde 22–25 yaş istihdamı, az etkilenenlerin %19 gerisinde.", u: "https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/" },
  { era: "Gelecek", y: "2025 → 2030", org: "WEF Future of Jobs", scope: "Küresel işveren anketi", find: "İşverenlerin %63'ü en büyük engelin beceri açığı olduğunu söylüyor. 2030'a kadar 170 milyon yeni rol bekleniyor.", u: "https://digital-skills-jobs.europa.eu/en/latest/news/great-skills-reset-wefs-future-jobs-report-2025-catch-22-future-work" },
  { era: "Gelecek", y: "2025 → 2035", org: "ABD BLS Meslek Görünümü", scope: "ABD resmî projeksiyonu", find: "Veri bilimi +%35, bilgi güvenliği +%21, yazılım +%10 büyüyor (bütün meslekler ortalaması +%3).", u: "https://www.bls.gov/ooh/" },
];
// X'in kendi logosu, yalnızca bir paylaşımın X'ten geldiğini belirtmek için (dış dosya yüklenmez).
const X_ICON = `<svg class="xmark" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" role="img" aria-label="X"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`;
// Gerçek röportajlar, açıklamalar ve X paylaşımları. Dış gömme betiği yüklenmez: özet ve kaynak bağlantısı çevrimdışı da görünür.
// "gist" bizim özetimizdir; doğrudan alıntı gibi yazmayın.
const POSTS = [
  { d: "2026-10-01", kind: "x", stance: "yontem", who: "Salvatore Sanfilippo", role: "Redis'in yaratıcısı", where: "X · @antirez", gist: "Yeni başlayanlara önerisi: Yapay zekâyla zaman kazan, ama gelişmek için yorumlayıcı ya da oyun gibi programları elle yaz.", u: "https://x.com/antirez/status/2105569301944238403", src: "X paylaşımı" },
  { d: "2026-09-23", kind: "roportaj", stance: "firsat", who: "Jensen Huang", role: "Nvidia CEO'su", where: "Ezra Klein / NYT röportajı", gist: "Yazılım mühendisliğinin amacının kod yazmak değil mühendislik olduğunu, kodlamadan önce de bu işin var olduğunu söylüyor. İki yıl içinde yapay zekâyla büyümüş yeni mezun kuşağının güçlü bir dalga getireceğini savunuyor.", u: "https://thenewstack.io/huang-ai-agents-engineers/", src: "The New Stack" },
  { d: "2026-08-04", kind: "roportaj", stance: "firsat", tr: true, who: "Mehmet Ali Tombalak", role: "TÜBİSAD Yönetim Kurulu Başkanı", where: "Üniversite tercih dönemi açıklaması", gist: "Yapay zekânın mühendisliği bitireceği algısının sektör verileriyle örtüşmediğini, asıl riskin bu dönüşümü yönetecek insan kaynağını yetiştirememek olduğunu vurguluyor.", u: "https://www.marjinal.com.tr/basin-bulteni/tubisaddan-universite-tercih-donemi-cagrisi-yapay-zek-korkusunu-degil-yetkinligini-buyutmeliyiz/17600", src: "TÜBİSAD bülteni" },
  { d: "2026-06-01", kind: "roportaj", stance: "uyari", tr: true, who: "Prof. Daron Acemoğlu", role: "MIT, 2024 Nobel Ekonomi Ödülü", where: "Koç Üniversitesi mezuniyet konuşması", gist: "Yapay zekânın insanın yerini almak zorunda olmadığını, insan becerisini tamamlayabileceğini söylüyor; ancak bugünkü yatırımların fazla otomasyona kaydığı konusunda uyarıyor.", u: "https://gazeteoksijen.com/bilim-ve-teknoloji/nobel-odullu-ekonomist-daron-acemoglu-yapay-zeka-verimlilikten-cok-guc-ve-serveti-merkezilestiriyor-280518", src: "Gazete Oksijen" },
  { d: "2026-02-25", kind: "x", stance: "yontem", who: "Andrej Karpathy", role: "OpenAI kurucu ekibinden", where: "X · @karpathy", gist: "Programlamanın birkaç ayda yavaş yavaş değil, bir anda değiştiğini ve kodlama ajanlarının yeni yeni gerçekten çalıştığını anlatıyor.", u: "https://x.com/karpathy/status/2026731645169185220", src: "X paylaşımı" },
  { d: "2025-12-01", kind: "roportaj", stance: "yontem", who: "Prof. Geoffrey Hinton", role: "Toronto Üniv., 2024 Nobel Fizik Ödülü", where: "Business Insider röportajı", gist: "Bilgisayar bilimi diplomasının kod yazmaktan fazlasını öğrettiği için uzun süre değerli kalacağını, ama sıradan programcılığın tek başına yetmeyeceğini söylüyor.", u: "https://e.vnexpress.net/news/tech/personalities/godfather-of-ai-geoffrey-hinton-says-computer-science-degree-will-remain-valuable-4991596.html", src: "VnExpress" },
  { d: "2025-11-11", kind: "roportaj", stance: "yontem", who: "Andrew Ng", role: "DeepLearning.AI kurucusu, Stanford", where: "Business Insider", gist: "“Kod öğrenmeyin” tavsiyesine karşı çıkıyor; eski usul satır satır değil, yapay zekâ destekli kodlamayı herkesin öğrenmesi gerektiğini ve üniversitelerin müfredatı yavaş güncellediğini söylüyor.", u: "https://www.businessinsider.com/andrew-ng-says-everyone-should-learn-to-vibe-code-ai-2025-11", src: "Business Insider" },
  { d: "2025-08-19", kind: "roportaj", stance: "firsat", who: "Matt Garman", role: "AWS CEO'su", where: "Matthew Berman podcast'i", gist: "Yeni mezunları yapay zekâyla değiştirmeyi “duyduğu en saçma fikirlerden biri” diye niteliyor; gençlerin yapay zekâ araçlarına en hızlı uyum sağlayan grup olduğunu ve 10 yıl sonrası için yeni mezun alımının şart olduğunu söylüyor.", u: "https://www.businessinsider.com/amazon-cloud-chief-replacing-junior-staff-ai-matt-garman-2025-8", src: "Business Insider" },
  { d: "2025-08-12", kind: "roportaj", stance: "firsat", who: "Sam Altman", role: "OpenAI CEO'su", where: "Cleo Abram / Huge Conversations", gist: "Bazı işlerin kesinlikle kaybolacağını kabul ediyor, ama bugün 22 yaşında mezun olsaydı kendini tarihin en şanslı genci sayacağını, gençlerin değişime daha çabuk uyduğunu söylüyor.", u: "https://www.businessinsider.com/sam-altman-ai-workforce-future-jobs-2025-8", src: "Business Insider" },
  { d: "2025-06-04", kind: "roportaj", stance: "firsat", who: "Sundar Pichai", role: "Google / Alphabet CEO'su", where: "Bloomberg Tech", gist: "Yapay zekâyı mühendislerin yerini alan değil, rutin işleri azaltan bir hızlandırıcı olarak gördüğünü ve mühendislik kadrosunu büyütmeye devam etmeyi beklediğini söylüyor.", u: "https://techcrunch.com/2025/06/04/alphabet-ceo-sundar-pichai-dismisses-ai-job-fears-emphasizes-expansion-plans/", src: "TechCrunch" },
  { d: "2025-05-28", kind: "roportaj", stance: "uyari", who: "Dario Amodei", role: "Anthropic CEO'su", where: "Axios röportajı", gist: "Yapay zekânın 1–5 yıl içinde giriş seviyesi beyaz yaka işlerinin yarısını etkileyebileceği ve işsizliğin %10–20 bandına çıkabileceği konusunda uyarıyor; şirketlerin ve devletlerin şimdiden hazırlanması gerektiğini söylüyor.", u: "https://fortune.com/2025/05/28/anthropic-ceo-warning-ai-job-loss/", src: "Fortune" },
  { d: "2025-02-02", kind: "x", stance: "yontem", who: "Andrej Karpathy", role: "OpenAI kurucu ekibinden", where: "X · @karpathy", gist: "“Vibe coding” kavramının doğduğu, yapay zekâyla yazılım geliştirme biçiminin değiştiğini anlatan paylaşım.", u: "https://x.com/karpathy/status/1886192184808149383", src: "X paylaşımı" },
];
// Üst menü: [görünen ad, sayfa]. Yeni sayfa eklemek için PAGES'e yazıp buraya bağlayın.
// "Nasıl kullanılır?" rehberi: menüdeki bölümleri kullanım sırasıyla anlatır.
const GUIDE = {
  title: "Skadi'yi nasıl kullanırım?",
  intro: "Skadi'yi, bölümünün geleceği hakkında kaygı taşıyan üniversite öğrencileri, yeni mezunlar ve aday öğrenciler için hazırladık. Amacımız kafandaki soru işaretlerini gerçek verilerle gidermek. Menüdeki bölümleri, kullanman için önerdiğimiz sırayla dizdik:",
  steps: [
    ["ana", "Keşfet", "Sık sorulan sorulara kaynaklı cevaplar bul: Mezun olunca beni ne bekliyor? Nereden başlamalıyım? Yapay zekâ işimi alacak mı?"],
    ["s-meslekler", "Meslekler", "Bölümünle ilgili meslekleri yan yana karşılaştır: ne iş yapılıyor, kaç açık ilan var, dünyada nasıl bir gelecek bekleniyor."],
    ["s-araclar", "Kendine bak", "Kısa bir testle seni neyin heyecanlandırdığını keşfet. Kaygın varsa küçük bir adımla başla."],
    ["endeks", "Beceri Sihirbazı", "Bildiğin becerileri işaretle; hangi alana ne kadar yakın olduğunu ve sırada ne öğrenmen gerektiğini anında gör."],
    ["sohbet", "Skadi AI", "Aklına takılan her şeyi sor. Yanıtlarını topladığımız gerçek ilan verisine dayandırır."],
  ],
  extra: "<b>Açık veri</b> ve <b>Raporlar</b> bölümleri, kaygı taşıyanlardan çok bu alanda akademik bilgi edinmek isteyenler için hazırlandı: ham veri, yöntem ve kaynaklı araştırmalar.",
  note: "Hesap açman gerekmez. Seçimlerin yalnızca kendi cihazında saklanır.",
};
const MENU = [
  { t: "Keşfet", go: "ana", items: [["Ana sayfa", "ana"], ["Tüm sorular", "s-sorular"], ...QUESTIONS.map(q => [q.q, "v-" + q.id])] },
  { t: "Meslekler", go: "s-meslekler" },
  { t: "Kendine bak", go: "s-araclar" },
  { t: "Beceri Sihirbazı", go: "endeks" },
  { t: "Açık veri", go: "veri" },
  { t: "Raporlar", items: [["Araştırma raporları", "arastirma"], ["Akademik beceriler", "akademik"], ["Genişletilmiş ilan pilotu", "kanit"], ["Günlük gelişmeler", "v-gundem"]] },
  { t: "Nasıl kullanılır?", guide: true },
  { t: "Hakkında", items: [["Skadi nedir?", "hakkinda"], ["Neden bu konu?", "neden"], ["Veri ve yöntem", "nasil"], ["Kaygın ağırlaştıysa", "yardim"], ["Projeye destek", "destek"], ["Ekip", "ekip"]] },
];
const PAGES = {
  hakkinda: { group: "Hakkında", h: "Skadi nedir?", body: `<p class="lead">Gelecek kaygısını veriye dayalı bir yol haritasına çeviren, öğrencilerin öğrenciler için yaptığı açık kaynak bir rehber.</p>
    <p>Mezuniyet yaklaştıkça aynı sorular dönüp duruyor: İş bulabilecek miyim? Doğru bölümde miyim? Herkes benden ileride mi?</p>
    <p>Skadi bu soruları küçümsemeden ele alır. Dünya Ekonomik Forumu, OECD, Stanford ve TÜİK gibi kurumların 25 araştırmasının ne gösterdiğini çizimlerle ve sade bir dille anlatır.</p>
    <p>Sonra kaygıyı somut bir adıma çevirir: Bildiklerin, bugün aranan becerilere ne kadar yakın? Bunu her gün güncellenen gerçek iş ilanlarıyla sınar ve sana öğrenmen gereken bir sonraki beceriyi söyler. Hesap yok, ücret yok, verin cihazından çıkmaz.</p>
    <p>Araştırmacılar için de açık: 70 kaynaklık arşiv ve her gün büyüyen ilan verisi indirilebilir.</p>
    <p><a href="tanitim.html">Skadi'yi adım adım, ekran görüntüleriyle anlatan tanıtım sayfası →</a></p>
    <p>Skadi bir tedavi veya teşhis aracı değildir.</p>` },
  neden: { group: "Hakkında", h: "Neden bu konu?", facts: ["emin", "ilo"], body: `<p class="lead">Çünkü bunu biz de yaşıyoruz.</p>
    <p>Celal Bayar Üniversitesi'nde bilgisayar mühendisliği öğrencisiyiz. Aynı kaygıyı hem kendimizde hem başka bölümlerdeki arkadaşlarımızda görüyoruz. Çoğumuz bunu yalnızca kendisi yaşıyor sanıyor.</p>` },
  yardim: { group: "Kendine bak", h: "Kaygın ağırlaştıysa", body: `<p class="lead">Gelecek kaygısı çok yaygın ve çoğu zaman küçük adımlarla hafifler. Ama uykunu, derslerini ya da günlük hayatını uzun süredir etkiliyorsa bunu tek başına taşımak zorunda değilsin.</p>
    <h2>Hemen yardım gerekiyorsa</h2><p>Kendine zarar verme düşüncesi ya da hayati bir tehlike varsa <b>112</b>'yi ara. Güvendiğin birine şimdi haber ver.</p>
    <h2>Üniversitende</h2><p>Hemen her üniversitede ücretsiz bir <b>psikolojik danışma ve rehberlik birimi</b> (PDR, PDRM ya da Sağlık-Kültür-Spor Daire Başkanlığı altında) bulunur. Öğrenci işleri ya da üniversitenin web sitesinden randevu alabilirsin. Kariyer merkezleri de ilk iş ve staj konusunda birebir görüşme yapar.</p>
    <p class="note">Skadi bir tedavi veya teşhis aracı değildir; yalnızca kariyerle ilgili bir sonraki adımı bulmana yardım eder.</p>` },
  destek: { group: "Proje desteği", h: "Skadi'ye nasıl destek olabilirsin?", body: `<p class="lead">Skadi reklamsız, ücretsiz ve tamamen açık kaynak bir öğrenci projesidir. Gelişmesine şu yollarla doğrudan katkı verebilirsin:</p>
    <h2>1. Yeni şirket ve açık ilan panosu öner</h2><p>Türkiye'den veya dünyadan herkese açık Greenhouse, Lever, Ashby, Recruitee ya da SmartRecruiters kariyer sayfası kullanan şirketleri <a href="https://github.com/bakimiraccanpolat/skadi/issues" target="_blank" rel="noopener">GitHub Issues</a> üzerinden önerebilirsin.</p>
    <h2>2. Veri doğrulamasına ve koda katıl</h2><p><code>data/dogrulama.csv</code> dosyasındaki 40 tabakalı ilandan birkaçını inceleyip beceri/alan doğruluğunu etiketleyerek ya da arayüz/veri hattı için Pull Request açarak akademik doğruluğu büyütebilirsin.</p>
    <h2>3. Projeyi arkadaşlarınla ve kulübünle paylaş</h2><p>Skadi'yi bölüm gruplarında paylaşmak ve geri bildirim bırakmak bizim için en büyük destek. <a href="https://github.com/bakimiraccanpolat/skadi" target="_blank" rel="noopener">GitHub deposuna yıldız ver →</a></p>
    <p class="note">Not: Skadi bir tıbbi veya psikolojik destek hizmeti değildir; kişisel kaygı için destek arıyorsan üniversitenin psikolojik danışma birimine başvurabilirsin.</p>` },
};

// "Bugün ilanlarda ne var?" bölümünde bir beceriye dokununca açılan kısa açıklama: nerede ve ne için kullanılır.
// Genel bilgi; rakam yazmayın, rakamlar ilan verisinden gelir.
const SKILL_INFO = {
  "Python": "Okunması kolay, çok amaçlı bir dil. Veri analizi, yapay zekâ, otomasyon betikleri ve web sunucularında yaygın; ilk dil olarak da sık seçilir.",
  "Java": "Büyük şirketlerin arka uç sistemlerinde, bankacılıkta ve Android uygulamalarında kullanılan, kurallı ve güçlü tipli bir dil.",
  "JavaScript": "Tarayıcıda çalışan tek yaygın dil. Web sayfalarını etkileşimli yapar; Node.js ile sunucuda da çalışır.",
  "TypeScript": "Türleri olan JavaScript. Büyük web projelerinde hataları kod çalışmadan yakalamak için kullanılır.",
  "C++": "Donanıma yakın ve çok hızlı bir dil. Oyun motorları, gömülü sistemler, tarayıcılar, finansal işlem sistemleri ve yüksek başarımlı yazılımlarda kullanılır.",
  "C#": "Microsoft'un genel amaçlı dili. .NET ile kurumsal arka uç sistemlerinde, masaüstü uygulamalarda ve Unity ile oyun geliştirmede kullanılır.",
  "Go": "Google'ın geliştirdiği sade ve hızlı bir dil. Bulut servisleri, ağ yazılımları ve DevOps araçlarında yaygın; Docker ve Kubernetes Go ile yazıldı.",
  "Rust": "Bellek hatalarını derleme anında engelleyen, C++ kadar hızlı bir dil. Sistem yazılımı, tarayıcı bileşenleri ve güvenlik açısından kritik altyapıda kullanılır.",
  "Kotlin": "Android uygulamaları için önerilen modern dil. Java ile birlikte çalışır, sunucu tarafında da kullanılır.",
  "Swift": "Apple'ın dili. iPhone, iPad ve Mac uygulamaları bununla yazılır.",
  "PHP": "Web sunucularında çalışan köklü bir dil. Pek çok içerik yönetim sistemi ve Laravel gibi çatılar bununla çalışır.",
  "Ruby": "Yazması keyifli olmasıyla bilinen bir dil. Ruby on Rails ile web uygulamalarında, özellikle girişimlerde kullanılır.",
  "Scala": "Java altyapısında çalışan, fonksiyonel programlamayı da destekleyen bir dil. Spark ile büyük veri işlemede sık görülür.",
  "SQL": "Veritabanından veri sorgulama dili. Neredeyse her alanda karşına çıkar: Uygulamalar verisini, analistler cevaplarını SQL ile bulur.",
  "NoSQL": "Tablo yerine belge, anahtar-değer gibi esnek yapılarda veri tutan veritabanları (MongoDB gibi). Çok büyük ve hızlı değişen veride kullanılır.",
  "Redis": "Veriyi bellekte tutan çok hızlı bir veri deposu. Önbellek, oturum bilgisi ve kuyruklar için kullanılır.",
  "Kafka": "Sistemler arasında sürekli akan olayları taşıyan bir altyapı. Gerçek zamanlı veri hatlarında kullanılır.",
  "Spark": "Çok büyük veriyi birçok bilgisayara bölerek işleyen bir motor. Veri mühendisliğinde yaygın.",
  "Airflow": "Veri işlerinin hangi sırayla ve ne zaman çalışacağını düzenleyen bir zamanlayıcı.",
  "dbt": "Veri ambarındaki tabloları SQL ile dönüştürmeyi düzenli ve test edilebilir hale getiren bir araç.",
  "Veri ambarı": "Analiz için toplanmış büyük veri depoları (Snowflake, BigQuery gibi). Şirketin raporları buradan beslenir.",
  "BI araçları": "Tableau, Power BI gibi raporlama ve gösterge paneli araçları. Veriyi yöneticilerin okuyacağı grafiklere çevirir.",
  "İstatistik": "Veriden güvenilir sonuç çıkarmanın temeli. Veri bilimi, deney tasarımı ve makine öğrenmesinde gerekir.",
  "A/B testi": "Bir ürünün iki sürümünü kullanıcılara gösterip hangisinin daha iyi çalıştığını ölçme yöntemi.",
  "Excel": "Tablolama programı. Hızlı analiz, raporlama ve iş birimleriyle veri paylaşımında hâlâ çok kullanılır.",
  "Makine öğrenmesi": "Bilgisayarın örneklerden öğrenerek tahmin yapması. Öneri sistemleri, dolandırıcılık tespiti ve sınıflandırmada kullanılır.",
  "Derin öğrenme": "Çok katmanlı yapay sinir ağlarıyla öğrenme. Görüntü tanıma, ses ve dil modellerinin temelinde var.",
  "PyTorch": "Derin öğrenme modellerini kurmak ve eğitmek için en yaygın Python kütüphanelerinden biri.",
  "TensorFlow": "Google'ın derin öğrenme kütüphanesi. Modelleri eğitmek ve ürünlerde çalıştırmak için kullanılır.",
  "LLM": "Büyük dil modelleri. Sohbet botları, metin özetleme ve kod yardımcıları gibi ürünlerin çekirdeği.",
  "RAG": "Dil modeline cevap vermeden önce ilgili belgeleri bulup veren yöntem. Şirket içi bilgiyle çalışan asistanlarda kullanılır.",
  "NLP": "Doğal dil işleme. Bilgisayarın metni ve konuşmayı anlaması; çeviri, arama ve metin sınıflandırmada kullanılır.",
  "Yapay zekâ araçları": "Copilot gibi kod yazmaya yardım eden araçlar. İlanlar bunları verimli kullanabilmeyi giderek daha çok anıyor.",
  "React": "Kullanıcı arayüzü yapmak için en yaygın JavaScript kütüphanesi. Web uygulamalarının ön yüzünde kullanılır.",
  "Vue": "Öğrenmesi kolay bir arayüz çatısı. Web uygulamalarının ön yüzünde kullanılır.",
  "Angular": "Google'ın kapsamlı web çatısı. Büyük kurumsal web uygulamalarında sık görülür.",
  "Next.js": "React üzerine kurulu bir çatı. Hızlı açılan, arama motorlarına uygun web siteleri yapmak için kullanılır.",
  "Node.js": "JavaScript'i sunucuda çalıştıran ortam. API'ler ve gerçek zamanlı uygulamalarda kullanılır.",
  "HTML/CSS": "Web sayfasının iskeleti ve görünüşü. Her web arayüzünün temeli.",
  "Spring": "Java ile kurumsal arka uç uygulamaları yazmak için en yaygın çatı.",
  ".NET": "Microsoft'un uygulama platformu. C# ile web, masaüstü ve bulut uygulamaları yazılır.",
  "Django/FastAPI": "Python ile web uygulaması ve API yazmak için kullanılan çatılar.",
  "REST API": "Uygulamaların internet üzerinden birbirleriyle veri alışverişi yapmasının en yaygın biçimi.",
  "GraphQL": "İstemcinin tam olarak hangi veriyi istediğini söyleyebildiği bir API sorgulama dili.",
  "gRPC": "Servislerin birbirleriyle çok hızlı konuşması için kullanılan bir iletişim yöntemi. Mikroservislerde yaygın.",
  "Android": "Google'ın mobil işletim sistemi. Uygulamaları genellikle Kotlin ya da Java ile yazılır.",
  "iOS": "Apple'ın mobil işletim sistemi. Uygulamaları Swift ile yazılır.",
  "React Native": "Tek bir JavaScript koduyla hem Android hem iOS uygulaması yapmaya yarayan çatı.",
  "Flutter": "Google'ın Dart diliyle hem Android hem iOS uygulaması yapmaya yarayan çatısı.",
  "Unity": "Oyun motoru. Mobil oyunlar başta olmak üzere 2D ve 3D oyunlar C# ile geliştirilir.",
  "Git": "Kodun sürümlerini takip eden araç. Ekipte birlikte çalışmanın ve GitHub'ın temeli.",
  "Docker": "Uygulamayı ihtiyaç duyduğu her şeyle birlikte paketleyen konteyner aracı. Her bilgisayarda aynı çalışmasını sağlar.",
  "Kubernetes": "Çok sayıda konteyneri sunucular üzerinde yöneten, ölçekleyen ve ayakta tutan sistem.",
  "AWS": "Amazon'un bulut hizmetleri. Sunucu, depolama ve veritabanı gibi altyapıyı kiralamak için en yaygın platform.",
  "GCP": "Google'ın bulut platformu. Veri ve yapay zekâ hizmetleriyle öne çıkar.",
  "Azure": "Microsoft'un bulut platformu. Kurumsal şirketlerde ve .NET dünyasında yaygın.",
  "Terraform": "Bulut altyapısını kodla tanımlayıp tekrar tekrar aynı biçimde kurmaya yarayan araç.",
  "CI/CD": "Kodu her değişiklikte otomatik olarak test edip yayına alan süreç.",
  "Linux": "Sunucuların büyük çoğunluğunda çalışan işletim sistemi. Komut satırı bilgisi neredeyse her teknik işte işe yarar.",
  "İzleme araçları": "Prometheus, Grafana gibi araçlar. Çalışan sistemin sağlığını ölçer, sorun çıkınca haber verir.",
  "Ağ bilgisi": "TCP/IP, DNS gibi bilgisayarların birbirine nasıl bağlandığına dair temel bilgi. Altyapı ve güvenlikte gerekir.",
  "Mikroservis": "Büyük bir uygulamayı birbiriyle konuşan küçük, bağımsız servislere bölme yaklaşımı.",
  "Dağıtık sistemler": "Birçok bilgisayara yayılmış ama tek bir sistem gibi çalışan yazılımlar. Büyük ölçekli servislerin temeli.",
  "Test otomasyonu": "Yazılımın testlerini elle değil, kodla otomatik çalıştırma. Kaliteyi korumak için kullanılır.",
  "Sızma testi": "İzin alınarak bir sisteme saldırgan gözüyle saldırıp açıkları bulma işi.",
  "SIEM": "Sistemlerdeki kayıtları toplayıp şüpheli olayları yakalayan güvenlik izleme araçları (Splunk gibi).",
  "OWASP": "Web uygulamalarındaki en yaygın güvenlik açıklarını listeleyen topluluk ve rehberleri.",
  "Tehdit modelleme": "Bir sistemi kurmadan önce nereden saldırıya uğrayabileceğini düşünüp önlem planlama.",
  "Olay müdahalesi": "Bir güvenlik saldırısı olduğunda tespit etme, durdurma ve sistemi düzeltme süreci.",
  "Kimlik yönetimi": "Kimin hangi sisteme erişebileceğini yöneten yapı (IAM, OAuth gibi).",
};
