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
    answer: "Bunu kimse kesin bilmiyor, en çok bilenler bile aynı fikirde değil. Aşağıdaki iki isim hem umudu hem riski birlikte söylüyor.", facts: ["ilo"], voices: ["hinton", "acemoglu"] },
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

// Üst menü: [görünen ad, sayfa]. Yeni sayfa eklemek için PAGES'e yazıp buraya bağlayın.
const MENU = [
  { t: "Hakkında", items: [["Skadi nedir?", "hakkinda"], ["Neden bu konu?", "neden"]] },
  { t: "Gelecek kaygısı", items: WORRIES.map(w => [w.say, "soru-" + w.id]) },
  { t: "Konuşanlar", items: Object.entries(VOICES).map(([k, v]) => [v.who, "kisi-" + k]) },
  { t: "Destek", go: "destek" },
  { t: "Ekip", go: "ekip" },
];
const PAGES = {
  hakkinda: { group: "Hakkında", h: "Skadi nedir?", body: `<p class="lead">Gelecek kaygısı yaşayan üniversite öğrencileri için hazırlanan bir site.</p>
    <p>Mezuniyet yaklaştıkça aynı sorular dönüp duruyor: İş bulabilecek miyim? Doğru bölümde miyim? Herkes benden ileride mi?</p>
    <p>Skadi bu soruları küçümsemeden ele alır. Alanı bilenlerin ne dediğini ve güvenilir kaynakların ne gösterdiğini bir araya getirir.</p>
    <p>Skadi bir tedavi veya teşhis aracı değildir.</p>` },
  neden: { group: "Hakkında", h: "Neden bu konu?", facts: ["emin", "ilo"], body: `<p class="lead">Çünkü bunu biz de yaşıyoruz.</p>
    <p>Bilgisayar mühendisliği öğrencisiyiz. Aynı kaygıyı hem kendimizde hem başka bölümlerdeki arkadaşlarımızda görüyoruz. Çoğumuz bunu yalnızca kendisi yaşıyor sanıyor.</p>` },
  destek: { group: "Destek", h: "Bunu tek başına taşımak zorunda değilsin", body: `<p class="lead">Kaygı uykunu, derslerini veya günlük hayatını etkiliyorsa biriyle konuşmanın zamanı gelmiş olabilir.</p>
    <h2>Üniversitende</h2><p>Üniversitelerin psikolojik danışma birimleri öğrencilerle görüşür. Nasıl randevu alacağını üniversitenin sitesinden veya öğrenci işlerinden öğrenebilirsin.</p>
    <h2>Yakınında</h2><p>Güvendiğin bir arkadaşına, ailenden birine veya danışman hocana tek bir cümleyle başlayabilirsin: “Bu aralar geleceği çok düşünüyorum.”</p>
    <h2>Acil durumda</h2><p>Kendine zarar verme düşüncen varsa bekleme, <a href="tel:112">112</a>'yi ara.</p>` },
};
