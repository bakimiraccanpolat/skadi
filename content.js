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

// Açılış cümlesi ve aşağı indikçe açılan sorular. İçeri girince görünen veriler app.js içindeki DETAILS'te.
const HERO = { title: "Haritasız başladın.", sub: "Herkes öyle başladı." };
const QUESTIONS = [
  { id: "is", scene: "is", tab: "Mezun olunca", q: "Mezun olunca beni ne bekliyor?", punch: "Bir kapı kapalı diye koridor bitmiyor.", text: "İstihdam, bekleme süresi, yapay zekânın etkisi ve yurt dışı. Gerçek rakamlarla.",
    parts: [["sans", "İş bulabilecek miyim?"], ["sure", "Ne kadar beklerim?"], ["uyum", "Kendi alanımda mı çalışırım?"], ["geri", "Herkes benden ileride mi?"], ["yz", "Yapay zekâ işimi alacak mı?"], ["yurtdisi", "Yurt dışında şansım var mı?"]] },
  { id: "yol", scene: "alan", tab: "Nereden başlamalı?", q: "Nereden başlamalıyım?", punch: "Bugün seçtiğin yol, ömür boyu seçtiğin yol değil.", text: "Alanların ve teknolojilerin karşılaştırması. Topladığımız iş ilanlarından hesaplandı.",
    parts: [["alan", "Hangi alan bana göre?"], ["ders", "Derslerim yeterli mi?"], ["teknoloji", "Hangi teknolojiyle başlamalıyım?"], ["sinif", "İkinci sınıftaysam ne yapmalıyım?"]] },
  { id: "gundem", scene: "yz", tab: "Gelişmeler", q: "Yazılım dünyasında neler oluyor?", punch: "Alanın içindekiler için: haberler, paylaşımlar, yapay zekâ animeleri.", text: "",
    parts: [["haber", "Son gelişmeler"], ["rakam", "Rakamlarla yapay zekâ"], ["paylasim", "Alanın içinden sesler"], ["anime", "Anime dövüşleri"]] },
];

// Gelişmeler bölümü. Haberi kaynağından okuyup kendi cümlenizle yazın, NEWS_DATE'i de güncelleyin.
const NEWS_DATE = "2026-12-19";
const NEWS = [
  { d: "2026-12-14", t: "Kling 4.5 çıktı, anime sahneleri akımı başladı", x: "Yeni video modeli tek seferde 45 saniyeye kadar, birden çok planlı ve sesli sahne üretebiliyor.", w: "Küçük ekipler de kısa animasyon deneyebiliyor. Öte yandan telif tartışması büyüyor.", s: "Higgsfield", u: "https://higgsfield.ai/blog/kling-4-5-on-higgsfield" },
  { d: "2026-12-11", t: "OpenAI, GPT-6.3 Astra'yı duyurdu", x: "Şirkete göre model kodlama, profesyonel işler ve görsel tasarımda güçlü. Sesi ve hareketi ilk kez doğrudan algılıyor.", w: "Önceki sürümün üzerinden yaklaşık bir ay geçmişti. Araçlar, ders kitaplarından hızlı değişiyor.", s: "CNBC", u: "https://www.cnbc.com/2026/12/11/openai-announces-gpt-6point3-astra-its-latest-ai-model.html" },
  { d: "2026-12-08", t: "Yazılımda giriş basamağı daralıyor", x: "ABD'de en çok iki yıl deneyim isteyen yazılımcı ilanlarının payı dört yılda %19,3'ten %14,1'e indi.", w: "Toplam yazılımcı istihdamı büyüyor, ama işi işte öğretmeye istekli şirket azalıyor. Projelerin daha çok önem kazanıyor.", s: "Fortune", u: "https://fortune.com/2026/12/08/young-workers-ai-entry-level-software-jobs-bar-going-up-burning-glass-girls-who-code/" },
  { d: "2026-10-28", t: "GitHub'da rekor yıl", x: "Geliştiriciler son 12 ayda GitHub'a 17,9 milyar kez kod gönderdi. Bu, 2024 ve 2025'in toplamından fazla.", w: "TypeScript birinciliğini korudu, en hızlı büyüyen büyük dil Rust oldu.", s: "GitHub Octoverse", u: "https://blog.github.com/news-insights/octoverse/octoverse-commits-pushes-reach-new-highs-in-2026-as-developers-build-with-agents/" },
  { d: "2026-10-14", t: "Linux, yapay zekâ kullanımını bildirme zorunluluğunu kaldırıyor", x: "Çekirdek geliştiricileri, koda yardımcı olan aracı belirten etiketi bırakma kararı aldı. Linus Torvalds araca değil, gönderenin kodunu anlayıp anlamadığına bakıyor.", w: "Yapay zekâyla yazmak sorun değil, yazdığını açıklayamamak sorun.", s: "The Register", u: "https://www.theregister.com/ai-and-ml/2026/10/14/linux-kernel-devs-drop-obligatory-confession-of-ai-tool-usage/5303140" },
];
// Gerçek X paylaşımları, resmî gömme aracıyla gösterilir. "gist" bizim özetimizdir; alıntı gibi yazmayın.
const POSTS = [
  { id: "2105569301944238403", at: "antirez", who: "Salvatore Sanfilippo", role: "Redis'in yaratıcısı, 1 Ekim 2026", gist: "Yeni başlayanlara önerisi: Yapay zekâyla zaman kazan, ama gelişmek için yorumlayıcı ya da oyun gibi programları elle yaz." },
  { id: "2026731645169185220", at: "karpathy", who: "Andrej Karpathy", role: "OpenAI kurucu ekibinden, 25 Şubat 2026", gist: "Programlamanın birkaç ayda yavaş yavaş değil, bir anda değiştiğini ve kodlama ajanlarının yeni yeni gerçekten çalıştığını anlatıyor." },
  { id: "1886192184808149383", at: "karpathy", who: "Andrej Karpathy", role: "2 Şubat 2025", gist: "“Vibe coding” kavramının doğduğu paylaşım." },
];
const CLIPS = [
  { yt: "8yPAB21x54M", t: "Baştan sona bir anime dövüş sahnesi", by: "Grow with Dani" },
  { yt: "ZT7aZqkB6ho", t: "Tek komutla üretilen dövüş", by: "Pro AI Income" },
];
const ANIME_POSTS = [
  { id: "2132538020817711615", at: "axultan", who: "Axultan", role: "14 Aralık 2026", gist: "Su büyücüsü ile ışık büyücüsünün dövüşü: önce manga olarak çizdiriyor, sonra canlandırıyor." },
  { id: "2132490420454326661", at: "higgsfield", who: "Higgsfield", role: "Resmî hesap, 14 Aralık 2026", gist: "Modelin tanıtım videosu." },
];
// Üst menü: [görünen ad, sayfa]. Yeni sayfa eklemek için PAGES'e yazıp buraya bağlayın.
const MENU = [
  { t: "Hakkında", items: [["Skadi nedir?", "hakkinda"], ["Neden bu konu?", "neden"]] },
  { t: "Bölümler", items: QUESTIONS.map(q => [q.q, "s-" + q.id]) },
  ...(SHOW_SPEAKERS ? [{ t: "Konuşanlar", items: Object.entries(VOICES).map(([k, v]) => [v.who, "kisi-" + k]) }] : []),
  { t: "Destek", go: "destek" },
  { t: "Ekip", go: "ekip" },
];
const PAGES = {
  hakkinda: { group: "Hakkında", h: "Skadi nedir?", body: `<p class="lead">Gelecek kaygısı yaşayan üniversite öğrencileri için hazırlanan bir site.</p>
    <p>Mezuniyet yaklaştıkça aynı sorular dönüp duruyor: İş bulabilecek miyim? Doğru bölümde miyim? Herkes benden ileride mi?</p>
    <p>Skadi bu soruları küçümsemeden ele alır. Güvenilir kaynakların ne gösterdiğini çizimlerle ve sade bir dille anlatır.</p>
    <p>Skadi bir tedavi veya teşhis aracı değildir.</p>
    <p class="note">Arka plan görüntüsü: GameplaysForFree (YouTube), “Minecraft Parkour Free To Use Gameplay”. Skadi resmî bir Minecraft ürünü değildir, Mojang veya Microsoft ile bağlantısı yoktur.</p>` },
  neden: { group: "Hakkında", h: "Neden bu konu?", facts: ["emin", "ilo"], body: `<p class="lead">Çünkü bunu biz de yaşıyoruz.</p>
    <p>Bilgisayar mühendisliği öğrencisiyiz. Aynı kaygıyı hem kendimizde hem başka bölümlerdeki arkadaşlarımızda görüyoruz. Çoğumuz bunu yalnızca kendisi yaşıyor sanıyor.</p>` },
  destek: { group: "Destek", h: "Bunu tek başına taşımak zorunda değilsin", body: `<p class="lead">Kaygı uykunu, derslerini veya günlük hayatını etkiliyorsa biriyle konuşmanın zamanı gelmiş olabilir.</p>
    <h2>Üniversitende</h2><p>Üniversitelerin psikolojik danışma birimleri öğrencilerle görüşür. Nasıl randevu alacağını üniversitenin sitesinden veya öğrenci işlerinden öğrenebilirsin.</p>
    <h2>Yakınında</h2><p>Güvendiğin bir arkadaşına, ailenden birine veya danışman hocana tek bir cümleyle başlayabilirsin: “Bu aralar geleceği çok düşünüyorum.”</p>
    <h2>Acil durumda</h2><p>Kendine zarar verme düşüncen varsa bekleme, <a href="tel:112">112</a>'yi ara.</p>` },
};
