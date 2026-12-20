# Skadi

**Gelecek kaygısını veriye dayalı bir yol haritasına çeviriyoruz.**

Yapay zekâ bu kadar hızlı gelişirken bilgisayar mühendisliği öğrencilerinin aklındaki soru aynı: "İleride işsiz mi kalacağız?" İnternette herkes farklı bir şey söylüyor. Skadi bu sesleri konunun en kapsamlı araştırmalarıyla (Dünya Ekonomik Forumu, OECD, Stanford, TÜİK ve 21 araştırma daha) yan yana koyar, her gün güncellenen gerçek iş ilanlarıyla sınar ve öğrenciye **hangi alana ne kadar yakın olduğunu ve öğrenmesi gereken bir sonraki beceriyi** söyler. Hesap yok, ücret yok, veri cihazdan çıkmaz. Grafikle cevap veren bir yapay zekâ asistanı ve araştırmacılar için 70 kaynaklık açık veri arşivi de içinde.

CampusHack 2026 için Celal Bayar Üniversitesi Bilgisayar Mühendisliği öğrencileri Miraç ve Deniz tarafından geliştirildi.

**Canlı site:** https://bakimiraccanpolat.github.io/skadi/ · **Tanıtım ve kullanım rehberi:** [`tanitim.html`](https://bakimiraccanpolat.github.io/skadi/tanitim.html) · Siteyi yerelde açmak için aşağıdaki [Kurulum](#kurulum) bölümü (tek komut, kurulum gerektirmez).

![Skadi açılış ekranı](tanitim/ana.webp)

## Jüri için 60 saniyelik tur

1. Örnek öğrenciyle açın: [bakimiraccanpolat.github.io/skadi/#sonuc?b=Python|Git|SQL](https://bakimiraccanpolat.github.io/skadi/#sonuc?b=Python%7CGit%7CSQL) (yerelde `http://127.0.0.1:8787/#sonuc?b=Python|Git|SQL`). Python, Git ve SQL bilen bir öğrencinin **11 alana** yakınlığı ve çevrimdışı alan tahmini görünür. Kendi becerilerinizi **Beceri Sihirbazı**'nda kutularını işaretleyerek seçebilirsiniz.
2. **Bu sonucu paylaş** ile aynı sonucu açan bağlantıyı alın. Seçimler yalnızca bağlantının `#` kısmında kalır, sunucuya gitmez.
3. **Adımımı göster** ile yakınlığı en çok artıran beceriyi, bir saatlik denemeyi ve başta/sonda "ne kadar netsin?" ölçeğini görün.
4. Skadi simgesiyle ana sayfaya dönün. Soldaki akış rayından **Meslekler**'e inip bir meslek seçin: ABD büyüme/ücret (BLS), en çok istenen 15 beceri, Türkiye ilanları.
5. Sağ alttaki **Skadi AI** kutucuğunu açın. Anahtarsız modda yanıtlar gerçek ilan verisinden kurallarla kurulur ve öyle etiketlenir. "Türkiye'deki ilanlara bakalım" ya da "Başka bir alan öner" deyin.
6. Ana sayfadaki üç sorudan birine dokunun ("Mezun olunca beni ne bekliyor?" vb.). İstihdam verileri ve sektördeki gelişmeler kaynaklarıyla açılır.

## Araştırma ve akademik beceriler

Üst menüdeki **Raporlar → Araştırma kütüphanesi** (`#arastirma`), güncel işgücü araştırmalarını ayrı kapsam ve paydalarla sunar. IMF WP/26/220, WEF Future of Jobs 2027, Burning Glass Institute, Indeed Hiring Lab, ILO, Eurostat, OECD ve TÜİK dahil 25 ayrıntılı çalışma kaydı ve 11 yeni birincil kaynak görüşü var. IMF'nin 700 milyonun üzerindeki ilan analizi ve WEF'nin 24 milyonun üzerinde çalışanı temsil eden işveren anketi, Skadi'nin kendi veri kümesine eklenmiş ilanlar olarak sayılmaz.

**Genişletilmiş ilan kanıtı** (`#kanit`) 19 Aralık günü daha geniş kaynak ve sözlükle hazırlanmış bağımsız pilot kesiti açar. 534 panodan 11.942 teknik ilan (524 işveren), 3.133 eşleştirme ilanı, 111 beceri ve 7.992 bölge × alan × ilan grubu × beceri gözlemi bulunur. Şirket ağırlığı ve Wilson belirsizlik aralıkları görünür. Arşiv, eşleştirme ve kaynak durumları `data/extended/` içindedir; bu kesit günlük ana veriyle birleştirilmez.

**Akademik beceriler** (`#akademik`), CS2023 (ACM/IEEE-CS/AAAI) 17 bilgi alanına bağlı 120 beceri ve uygulama görevini sunar. O*NET 31.1'in 8 meslek kodunda 1.088 önem/düzey ölçümü ve 1.934 yazılım bağlantısı, BLS meslek projeksiyonları ve beceri sıralamalarıyla birlikte incelenebilir. BLS beceri sıralamaları O*NET temellidir. Rakamlar ABD kapsamındadır. Skadi'nin kendi öğrenme önerisi günlük ilan örnekleminden gelir, akademik temel ve dış kanıtlar ayrıca gösterilir.

Veriler ve yöntem: [`data/RESEARCH.md`](data/RESEARCH.md), [`data/research.json`](data/research.json), [`data/academic.json`](data/academic.json), [`data/bls-skills.json`](data/bls-skills.json) ve [`data/research-manifest.json`](data/research-manifest.json). Üretilen dosyalar ve ölçümler `python collector/research.py` ve `python -m unittest discover -s tests -v` komutları ile kontrol edilebilir.

## Problem

Biz de bilgisayar mühendisliği öğrencisiyiz. "Mezun olunca ne olacak?" sorusunu hem kendimizde hem başka bölümlerdeki arkadaşlarımızda görüyoruz. Öğrenciler ne öğrenmeleri gerektiğini sosyal medyadaki başarı hikâyelerinden ve birbirini tutmayan tavsiyelerden çıkarmaya çalışıyor.

| Bulgu | Kaynak |
|---|---|
| Bilişim lisans mezunlarının kayıtlı istihdam oranı %76,7 (bütün lisans: %73,9); ilk işe giriş 11,4 ay (bütün lisans: 14,2); bilişimde alanıyla uyumlu işte çalışan %56,1 | [TÜİK 2025, Ekonomist](https://www.ekonomist.com.tr/egitim/tuik-verileri-aciklandi-en-hizli-is-bulan-ve-en-cok-kazandiran-bolumler-belli-oldu-77098) |
| ABD'de 2025–35 büyümesi: veri bilimciler %35, bilgi güvenliği analistleri %21, yazılım geliştiriciler %10; bütün meslekler %3 | [BLS Meslek Görünümü El Kitabı](https://www.bls.gov/ooh/) |
| Öğrencilerin %46,6'sı mezun olduktan sonra 6 ayda iş bulacağından emin değil | [Youthall anketi, BirGün](https://www.birgun.net/haber/kriz-pahalilik-guvencesizlik-ulke-kaygi-cenneti-655296) |
| Lisans mezunlarının ilk işini bulması ortalama 14,2 ay sürüyor | [TÜİK 2025, Ekonomist](https://www.ekonomist.com.tr/egitim/tuik-verileri-aciklandi-en-hizli-is-bulan-ve-en-cok-kazandiran-bolumler-belli-oldu-77098) |
| YÖK verisinde lisans düzeyindeki uygulamalı programların en kalabalığı bilgisayar mühendisliği: 87.788 öğrenci (önlisans bilgisayar programcılığında ayrıca 56.615) | [YÖK, Kasım 2025, Cumhuriyet](https://www.cumhuriyet.com.tr/egitim/yok-turkiye-de-6-7-milyon-yuksekogretim-ogrencisi-187-bin-ogretim-elemani-bulunuyor-2450609) |
| 15–24 yaş işsizliği %14,4 (Ekim 2026); atıl işgücü %31,6 | [TÜİK, Alomaliye](https://www.alomaliye.com/2026/11/30/issizlik-orani-aciklandi-ekim-2026/) |
| Ücretli çalışan lisans mezunlarının %56,7'si alanına uygun bir işte | [TÜİK 2025, Alomaliye](https://www.alomaliye.com/2026/07/23/yuksekogretim-istihdam-gostergeleri-2025/) |
| Dünyada her 3 gençten 2'si işini kaybetmekten endişeli | [ILO 2024](https://www.ilo.org/resource/article/global-employment-trends-youth-2024-figures) |

## Çözüm

0. **Mesleğini seç veya Skadi AI ile konuş.** Bilgisayar mühendisliğinden açılan **11 uzmanlık alanını** (Full-Stack, Backend, Frontend, Yapay Zekâ/ML, Veri, Siber Güvenlik, DevOps/SRE, Mobil, Oyun/Grafik, Test Otomasyonu/QA, Gömülü/Robotik) yan yana karşılaştırabilir ya da **Skadi AI** (`#sohbet`) ile doğal Türkçe konuşarak sana uygun yolu keşfedebilirsin.
1. **Bildiklerini seç.** Derste görüp küçük bir şey yapabildiğin becerileri işaretlersin. Hesap açman gerekmez.
2. **Gerçek ilanlarla karşılaştır.** 11 alanın her birinde ilanların istediği becerilerin ne kadarını bildiğini görürsün. 30'dan az ilanı olan alanlarda yüzde yerine ilan sayısı gösterilir.
3. **Tek bir adım al.** Yakınlığını en çok artıracak beceriyi ve onu bir saatte denemenin yolunu söyleriz.
4. **Keşfet.** Ana sayfadaki üç kapı ("Mezun olunca beni ne bekliyor?", "Nereden başlamalıyım?", "Yazılım dünyasında neler oluyor?") girdap geçişiyle o konunun kaynaklı grafiklerine açılır: TÜİK istihdam rakamları, alan–beceri ısı haritası, giriş seviyesi ilanlardaki değişim, GitHub ve Stack Overflow verileri.

Bunların yanında:

- **Meslek sayfası:** Her meslek için istatistik kutuları, en çok istenen 15 beceri, bildiklerinle yakınlığın, bir saatlik deneme, Türkiye'deki açık ilanlar ve kaynaklar.
- Üst menüdeki duraklatma düğmesi gökyüzü hareketini durdurur ve portal geçişini atlar. Cihazın hareket azaltma ayarı açıksa site bunu otomatik uygular.

- **Beceri Sihirbazı:** Bildiğin becerilerin kutusunu işaretle; her alana yakınlığın sayfa yenilenmeden anında değişir. 70 becerinin hepsi aranabilir. Piyasanın genel resmi de burada: En çok istenen 25 beceri, alanlara göre ilan sayıları, beceri grupları, Dünya–Türkiye karşılaştırması ve sıralanabilir, aranabilir bir tablo. Bölge, alan ve "yalnızca yeni mezun" süzgeçleri bütün grafikleri birlikte değiştirir. Seçtiğin beceriler grafiklerde ✓ ile işaretlenir. 30 ilanın altındaki seçimlerde yüzde yerine ilan sayısı gösterilir.
- **Türkiye'deki açık ilanlar:** Alana ve yeni mezuna açık olup olmamasına göre süzülebilir. Bildiğin beceriler ilanlarda işaretlenir.
- **Sekiz soru:** Öğrencilerin en çok sorduğu sorular, kodla çizilmiş hareketli sahnelerle ve kaynaklı rakamlarla.
- **Kaygını adım adım ele al:** Başta "ne kadar netsin?" (1–5) sorusunu işaretlersin, kaygı cümleni seçersin, kısa bir cevap okursun, bir saatlik deneme ve tek adımı görürsün. Sonda aynı soruyu tekrar işaretleyip farkı görürsün. Bu ölçek ürünün başarı ölçütüdür; yalnızca cihazında tutulur.
- **Skadi AI:** Sohbetle yön bulma. Kendi OpenRouter anahtarınla bir dil modeline (DeepSeek) bağlanır ve yalnızca sitenin verisiyle beslenir; anahtarsız modda gerçek ilan verisinden kurallarla yanıt verir. Kriz ifadelerinde kariyer önerisi vermez, 112'ye ve üniversitenin psikolojik danışma birimine yönlendirir.

| Sıradaki adım: yakınlığı en çok artıran beceri | Meslek sayfası | Skadi AI: grafikli cevap (çevrimdışı mod) |
|---|---|---|
| ![Sıradaki adım ekranı](tanitim/adim.webp) | ![Meslek sayfası](docs/meslek.jpg) | ![Skadi AI grafikli cevap](tanitim/sohbet.webp) |

Skadi bir tedavi veya teşhis aracı değildir. Kaygı ağırlaştığında nereye başvurulacağı sitedeki **Kaygın ağırlaştıysa** sayfasındadır.

### Neden bu çözüm?

| | Gerçek ilan verisi | Sana özel | Ne öğreneceğini söyler | Kaynağını gösterir |
|---|:-:|:-:|:-:|:-:|
| İlan siteleri (Kariyer.net, LinkedIn ilan listesi) | ✓ | | | ✓ |
| CV/ilan eşleştiriciler (LinkedIn Skills Match, Youthall AI CV analizi) | ✓ (tek ilan) | ✓ | kısmen | |
| Yol haritaları (roadmap.sh gibi) | | | ✓ | ✓ |
| Genel amaçlı sohbet botları | | ✓ | ✓ | |
| Kariyer merkezi, danışman | | ✓ | ✓ | |
| **Skadi** | ✓ | ✓ | ✓ | ✓ |

- **Eşleştiricilerden farkı:** Çoğu tek bir ilana ya da CV'ye bakar (Jobscan, Teal, LinkedIn Skills Match); çok ilanı tarayanlar İngilizce ve CV ister. Çoğu hesap veya ücretli üyelik ister ve yöntemini açmaz. Skadi bir alanın bütün ilanlarına bakar, hesap istemez, verisini ve yöntemini açık yayınlar.
- **Önerinin doğruluğu:** Yakınlık, ilan başına "istenen becerilerin kaçını biliyorsun" oranının ortalamasıdır, dolayısıyla becerilerin katkıları toplanabilir. Bu yüzden katkısı en büyük beceri, **bu ölçüye göre** kesin en iyi seçimdir; ilk *k* beceri de *k* becerilik bütün seçenekler arasında en iyisidir (`app.js` içindeki `gains`). Ölçü becerilerin öğrenme süresini ve işe alınma ihtimalini hesaba katmaz.
- **Hafiflik:** Çatı, paket, sunucu ya da hesap yok. Site tek bir statik klasördür ve ilk açılıştan sonra internet olmadan da çalışır.
- **Gizlilik:** Seçimler yalnızca tarayıcıda saklanır, hiçbir yere gönderilmez. Tek istisna: Skadi AI'a kendi OpenRouter anahtarını girersen sohbet mesajların ve seçtiğin beceriler yanıt üretmek için OpenRouter'a gider. Anahtar yalnızca o sekmede (sessionStorage) durur, sekme kapanınca silinir.

### Neden şimdi? Etki

- **Kaç kişi?** YÖK verisinde lisans düzeyindeki uygulamalı programların en kalabalığı 87.788 öğrenciyle bilgisayar mühendisliği; önlisans bilgisayar programcılığında 56.615 öğrenci var (YÖK, Kasım 2025, Cumhuriyet). Dünyada her 3 gençten 2'si işini kaybetmekten endişe ediyor (ILO 2024).
- **Kayıp ne kadar?** Bir lisans mezunu ilk işini ortalama 14,2 ayda, bilişim mezunu 11,4 ayda buluyor (TÜİK 2025). 2026 net asgari ücretiyle (28.075,50 TL, [BloombergHT](https://www.bloomberght.com/2026-asgari-ucreti-3764576)) bu, bilişim mezunu başına en az **≈320 bin TL**, ortalama lisans mezunu başına **≈399 bin TL** kaçan gelir demek. Bekleme süresini bir ay kısaltmak bile mezun başına ≈28 bin TL eder.
- **Neden şimdi?** Giriş seviyesi yazılım ilanlarında en çok 2 yıl deneyim isteyenlerin payı %19,3'ten %14,1'e indi (Burning Glass Institute, Fortune). İlanlarda yapay zekâ becerileri hızla yayılıyor. Öğrencinin "bu hafta ne öğreneyim" sorusunun cevabı her ay değişiyor; Skadi bu yüzden veriyi her sabah yeniler.
- **Başarıyı nasıl ölçüyoruz?** Kaygı akışının başında ve sonunda "bu hafta ne öğreneceğin konusunda ne kadar netsin?" (1–5) sorulur. Hedef: ortalama en az 1 puan artış ve öğrencinin tek adımı 2 dakikanın altında bulması. Ölçüm yalnızca cihazda tutulur; toplu sonuç için anonim kısa anket kullanılır.

### Ölçeklenebilirlik: 50'den 50.000 kullanıcıya

Bütün hesap kullanıcının tarayıcısında yapılır, veri statik dosyalardır. Sunucu, veritabanı ya da oturum yoktur. Bu yüzden 50 ile 50.000 kullanıcı arasındaki fark yalnızca statik dosya trafiğidir ve GitHub Pages ya da Cloudflare Pages gibi bir CDN'de **ücretsiz** karşılanır. Veri toplayıcı kullanıcı sayısından bağımsız olarak günde bir kez çalışır (≈1 dakika, GitHub Actions ücretsiz kotası). Büyümede bilinen darboğazlar ve çözümleri:

| Darboğaz | Bugün | Çözüm |
|---|---|---|
| İlk yükleme | `postings.js` 782 KB (gzip ile 101 KB) | Alan başına parçalara bölmek, sıkıştırılmış sunmak |
| Dil modeli maliyeti | Kullanıcının kendi anahtarı; anahtarsız çevrimdışı | Kotalı, önbellekli küçük bir proxy |
| ATS istek sınırları | 449 pano, sıralı ve aralıklı istek | Pano sayısı arttıkça günlere yaymak |

### Yol haritası

1. **0–1 ay:** Türkiye kapsamını büyütmek: SmartRecruiters ve Recruitee'deki Türk şirketlerini eklemek, kariyer merkezleriyle pilot. Öneriyi isteğe bağlı olarak yalnızca yeni mezun ilanlarıyla hesaplamak.
2. **1–3 ay:** 3 üniversitede, 100 öğrenciyle başta/sonda netlik ölçümü. `dogrulama.csv` ile beceri tanımanın kaçırdıklarını ölçmek.
3. **3–12 ay:** Bölümler için müfredat–piyasa karşılaştırma paneli (hangi derste hangi beceri, ilanlarda ne kadar isteniyor).

## Teknoloji

- **Site:** HTML, CSS ve JavaScript. Çatı veya paket kullanılmıyor. Yıldızlar tarayıcıda çiziliyor. Gezegenler ve ufuk yerel WebP dosyalarından yükleniyor.
- **Çevrimdışı:** Service worker ve web uygulama bildirimi (manifest). Telefona uygulama gibi eklenebilir.
- **Veri toplayıcı:** Python 3.12, yalnızca standart kütüphane.
- **Makine öğrenmesi:** Bernoulli Naive Bayes ile çok sınıflı lojistik regresyonun ortalaması (alan tahmini), NPMI beceri grafı. Python'da eğitilir, tarayıcıda çevrimdışı çalışır.
- **Dil modeli (isteğe bağlı):** OpenRouter üzerinden DeepSeek V4.1 Flash, JSON eylem protokolü. Anahtar yoksa çevrimdışı kural motoru.
- **Test:** `unittest`, 32 test (veri bütünlüğü, kesinti koruması, satır sonu/SHA-256 tekrarlanabilirliği, ML taban çizgisi).
- **Otomasyon:** GitHub Actions ilan verisini her gün yeniler (`.github/workflows/veri.yml`).
- **Saklama:** Tarayıcının kendi belleği. Hesap ve sunucu yok.

## Mimari

```
Lever, Greenhouse, Ashby, Recruitee, SmartRecruiters TR ve Workable'ın açık Türkiye araması (20 Aralık'ta 458 işverenden ilan geldi; 15'i Workable aramasından)
        |
collector/run.py      her gün GitHub Actions ile çalışır: ilanları çeker, eler, 11 alana ve 70 beceriye ayırır
collector/ai_engine.py NPMI beceri grafı, alan imza becerileri, öğrenme yolları ve GroupKFold ile ölçülen alan tahmin modeli (Naive Bayes + lojistik regresyon)
        |
data/postings.*       eşleştirme örneklemi (2.705 ilan, 88'i Türkiye)
data/ozet.js          günlük özet + Wilson %95 GA + kaynak/eksik veri dağılımı
data/ai_analiz.*      çevrimdışı ML modeli ve beceri grafı (window.SKADI_AI)
data/istatistik.csv   bölge × alan × beceri Wilson %95 güven aralıkları
data/manifest.json    tüm veri dosyalarının SHA-256 doğrulama özetleri
        |
index.html + app.js + SkadiAI/   ekranlar, yakınlık hesabı ve Skadi AI sohbeti
        |
sw.js                 son kopyayı saklar, internet yokken de açılır
```

| Dosya | Görevi |
|---|---|
| `content.js` | Sorular, metinler, kaynaklar, haberler, karşılaştırma tablosu |
| `detail.js` | Kapıların içindeki ayrıntılı grafikler ve kaynak listesi |
| `app.js` | Ekranlar, geçişler, yakınlık hesabı |
| `scenes.js` | Hareketli çizimler (SVG) |
| `endeks.js` | Beceri Sihirbazı: tik kutuları, canlı yakınlık, grafikler, süzgeçler, tablo |
| `portal.js` | Sorunun içine giriş geçişi (WebGL girdap) |
| `uzay.js`, `uzay.css` | Yıldızlar, takımyıldız etkileşimi, hareket ayarı ve ekran düzeni |
| `map.js` | İsteğe bağlı harita arka planı |
| `theme.js` | Renk ve biçim ayarları |
| `design.js` | Adrese `?tasarim` eklenince açılan tasarım paneli |
| `sw.js`, `manifest.webmanifest` | Çevrimdışı çalışma, uygulama gibi ekleme |
| `collector/skills.py` | Beceri listesi ve tanıma kuralları |
| `collector/companies.json` | Taranan şirketler |
| `data/kontrol.md` | Beceri tanıma doğruluk kontrolü |

## Kurulum

Siteyi açmak için proje klasöründe:

```
python -m http.server 8787 --bind 127.0.0.1
```

Ardından tarayıcıda `http://127.0.0.1:8787` adresini açın.

Skadi AI'ı bir dil modeline bağlamak isterseniz (isteğe bağlı) iki yol var: sohbetteki **i** penceresine OpenRouter anahtarınızı yazın ya da `SkadiAI/config.local.example.js` dosyasını `SkadiAI/config.local.js` adıyla kopyalayıp anahtarı yazın ve tarayıcı konsolunda bir kez `localStorage.skadi_local_config = 1` çalıştırın. Bu dosya `.gitignore`'dadır. Anahtar olmadan da sohbet çevrimdışı modda çalışır.

**CampusHack geçici demo anahtarı:** Jüri gösterimi için yalnızca Skadi'ye ayrılmış, düşük harcama limitli ve sonradan iptal edilebilir OpenRouter anahtarı kullanın. Anahtarı yerel oturumdaki `i` penceresine yazın. Herkese açık JavaScript, README ve Git geçmişinde gerçek anahtar yayınlamayın; statik sitedeki her değer ziyaretçiler tarafından okunabilir. GitHub Actions Secrets yalnız sunucu tarafındaki işler içindir ve tarayıcıya gizli anahtar dağıtmaz. Demo bitince anahtarı OpenRouter üzerinden iptal edin. Örnek yapılandırma boş anahtarla depodadır.

Testler (ağ gerektirmez):

```
python -m unittest discover -s tests -v
```

İlan verisini elle yenilemek için (yaklaşık bir dakika):

```
python collector/run.py
```

Yeni veri öncekinin %60'ından küçük gelirse (örneğin bir kaynak çalışmıyorsa) dosya yazılmaz. Yine de yazmak için `--zorla` ekleyin.

## Veri ve Akademik Standartlar

20 Aralık 2026 [arşiv özetinde](data/ozet.js) **458 işverenden 10.427 teknik ilan** ve **53 ülke** bulunuyor (541 ilanın ülkesi konumdan okunamadı) (6 açık kaynak: Greenhouse, Ashby, Lever, Recruitee, SmartRecruiters TR, Workable Türkiye araması; Türkiye'de 107 teknik ilan). [Eşleştirme örnekleminde](data/postings.csv) **2.705 ilan** (2.617 dünya, 88 Türkiye) ve [günlük gündemde](data/gundem.js) **32 kayıt** (8 lider, 8 dünya, 8 Türkiye, 8 Hacker News) yer alıyor.

- **Örnekleme çerçevesi şeffaflığı:** İstatistikler tüm ulusal iş piyasasını değil, izlenen 458 işverenin açık ATS panolarını temsil eder. Bu çerçeve [data/DATASHEET.md](data/DATASHEET.md) belgesinde, [data/istatistik.csv](data/istatistik.csv) Wilson %95 güven aralıklarında ve `ozet.js` içindeki `sourceMix` / `missingness` alanlarında açıkça raporlanır.
- **FAIR & Tekrarlanabilirlik:** Makinece okunabilir şema [data/datapackage.json](data/datapackage.json), dosya bütünlüğü [data/manifest.json](data/manifest.json) (SHA-256), akademik atıf [CITATION.cff](CITATION.cff), otomatik bütünlük testleri [tests/test_pipeline.py](tests/test_pipeline.py) (`python -m unittest discover -s tests -v`) ve doğrulama hesaplayıcısı [collector/degerlendir.py](collector/degerlendir.py) (etiketler şu an tek etiketleyici olarak yapay zekâ tarafından konuldu; ikinci, insan etiketleyici yol haritasında).
- **Kaynak etiği:** Kariyer.net, LinkedIn gibi üçüncü parti ilan siteleri kazınmaz; kişisel veri ve ham ilan gövdesi saklanmaz.
- **Eşleştirme kuralları:** Dünya setinde kıdemli/yönetici ilanları çıkarılır (başlığı aynı zamanda giriş seviyesi diyenler, örneğin "Senior/Junior", kalır), şirket başına en çok 60 ilan alınır ve 365 günden eski ilanlar dışlanır. Türkiye setinde kota uygulanmaz; 2 yıldan eski ilanlar dışlanır (19 Aralık toplamasında bu kural 14 eski Türkiye ilanını çıkardı).
- **Çevrimdışı alan tahmini:** Bernoulli Naive Bayes ile çok sınıflı lojistik regresyonun (softmax, L2) olasılık ortalaması; ağırlık ayarlanmadı (0,5 / 0,5). Şirket bazlı 5-katlı GroupKFold'da (model test edildiği şirketi eğitimde görmez) 11 alan arasından doğru alanı %61 oranında ilk sırada, %84 oranında ilk iki tahmininde bulur. Karşılaştırma: rastgele %9, hep en kalabalık alan %41, Naive Bayes tek başına %56, lojistik regresyon tek başına %62 (ama küçük alanlarda daha zayıf: macro-F1 %47; ortalama %50). Brier 0,54; yalnız alan paylarıyla 0,77. Hataların çoğu genel yazılım, backend, DevOps ve yapay zekâ gibi iç içe geçen alanlar arasında; bu yüzden site ilk üç alanı gösterir. Etiketler başlıktan kuralla çıkarıldığı için bu ölçü kural etiketleriyle uyumdur.

**Yakınlık** yüzdesi, bir alandaki ilanların istediği becerilerden ortalama kaçını bildiğinizdir. İşe alınma ihtimali değildir.

![Beceri Sihirbazı](tanitim/sihirbaz.webp)

![Türkiye'deki açık ilanlar](docs/turkiye.jpg)

### Rakam denetimi

Sitedeki elle yazılmış her rakam 19 Aralık 2026'da kaynağından tekrar okundu.

| Rakam | Kaynak | Durum |
|---|---|---|
| Lisans istihdamı %73,9 (2024: %75,0), ilk iş 14,2 ay, alan uyumu %56,7 | Alomaliye ve Cumhuriyet, TÜİK 2025 | Doğrulandı |
| Lisans istihdamı 2022 %75,1, 2023 %75,6 | Dünya Gazetesi, TÜİK | Doğrulandı (2024 için %75,0 Alomaliye/Cumhuriyet'te) |
| Alanlara göre istihdam ve ilk iş süresi (sağlık, mühendislik, bilişim, eğitim, iş-yönetim-hukuk, hizmetler) | Alomaliye, Dünya | Doğrulandı |
| Bilgisayar mühendisliği %80,8, 11,2 ay | Tercih Rehberim, TÜİK 2025 bölüm geneli | İkincil kaynak; haberlerde yalnızca alan düzeyi var. Sitede yıldızla işaretli |
| Yazılım ilanlarında en çok 2 yıl deneyim isteyenler %19,3 → %14,1 | Fortune, Burning Glass Institute | Doğrulandı |
| GitHub: 17,9 milyar push, ajanla başlatılan PR'lar %17 → %40+ | GitHub Octoverse 2026 | Doğrulandı |
| Yapay zekâya doğrulayabildiğinde güvenenler %48 | Stack Overflow 2026 | Doğrulandı |
| %46,6 emin değil (2.763 üniversite öğrencisi) | Youthall, BirGün | Doğrulandı |
| ABD 2025–35 büyüme ve Mayıs 2025 medyan ücretler (11 meslek) | BLS Meslek Görünümü El Kitabı | 19 Aralık'ta 7 sayfa tek tek açıldı; web geliştirici (%5, $99.520), QA (%6, $104.300) ve donanım mühendisi (%9, $161.740) satırları düzeltildi, kalanı tutuyor |

### Sınırlar

- İlanlar bütün iş piyasasını temsil etmez, teknoloji şirketleri ağırlıktadır. Arşivi tek başına en çok etkileyen işveren SpaceX'tir (%9,4); öneriler şirket başına en çok 60 ilanla hesaplandığı için tek şirket öneriyi belirleyemez, ama Açık veri sayfasındaki ham dağılımlar bu ağırlığı taşır.
- Alan başlıktan sınıflandırılır: yalnızca "Engineer" yazan başlıklar genel yazılım alanına düşer; donanım başlıkları (PCB, RF, uçuş, üretim) elenir ama bazıları kaçabilir.
- Türkiye için Workable'ın herkese açık arama uç noktası da kullanılır. robots.txt arama sayfalarını kısıtlar ve yapay zekâ eğitimine izin vermez; istekler günde bir kez atılır, bu ilanlar ML modelinin eğitiminde kullanılmaz, aracı/işe alım firmaları elenir. Türkiye'deki açık ilanların yalnızca birkaçı staj veya yeni mezun ilanıdır.
- Türkiye verisi yüzde vermek için çok az (her alanda 30'dan az ilan). Bu yüzden ilanlar liste olarak gösterilir. Türkiye ilanları çoğunlukla İstanbul'daki teknoloji ve oyun şirketlerinden geliyor.
- Beceriler kurallarla otomatik bulunur. İlk sürümde (6 alanlı sınıflandırma) 30 ilanlık bir kontrolde bulunan 168 becerinin 161'i (%96) doğruydu, alan 30 ilanın 26'sında doğruydu. Bu ölçüm bugünkü 11 alanlı sınıflandırmayı kapsamaz ve kaçan becerileri ölçmedi. Ayrıntı: [`data/kontrol.md`](data/kontrol.md). Güncel 11 alanlı sınıflandırma, 40 ilanlık tabakalı örnekte (`data/dogrulama.csv`, her ilanın tam metni okunarak) ölçüldü: alan %95 (38/40, κ 0,945), beceri kesinliği %96,6, sözlük içi duyarlılık %97,4 (`python collector/degerlendir.py`). Etiketleri bir yapay zekâ (Claude) koydu, tek etiketleyicidir; ayrıntı ve sınırlar `data/kontrol.md`'de.
- Aynı şirketin ilanları birbirine benzediği için gerçek belirsizlik, Wilson aralıklarının yaklaşık 3–6 katıdır (şirket kümelemesi; örneğin AWS'de SpaceX ilanların %10,6'sı). `istatistik.csv` aralıkları bu yüzden alt sınır kabul edilmelidir.
- Yakınlık "Python ya da Java ya da Go" gibi alternatif listeleri ayrı beceri sayar; bu yüzden Python birçok alanda ilk öneri çıkar. C dili beceri sözlüğünde yoktur (gömülü alan için eksik).
- Kıdemli ilanlar arşivin %60'ı, ABD ilanları %55'idir. Öneriler dünya ilanlarından hesaplanır; bunların yaklaşık %10'u staj/yeni mezun ilanıdır.
- Yapay zekânın işe etkisini gösteren rakamlar ABD verisidir. Türkiye için aynı ölçümü bulamadık.
- Kalıcı araştırmalar ve öne çıkan röportaj/X özetleri kaynağından doğrulanarak eklenir; günlük gündem ve lider akışı ise `collector/gundem.py` ile her sabah otomatik güncellenir (`data/gundem.js`).
- Bilgisayar mühendisliğine özel istihdam rakamı (%80,8, 11,2 ay) ikincil kaynaktan (Tercih Rehberim, TÜİK 2025 bölüm geneli); sitede böyle işaretli.
- İlan metinleri ve kişisel veri saklanmaz. Yalnızca başlık, şirket, konum, tarih, beceriler ve bağlantı tutulur.

![Veri ve yöntem sayfası](docs/nasil.jpg)

## Açık veri (araştırmacılar için)

Veri hattı her sabah bütün teknik ilanları ayrıca bir araştırma arşivine ekler. Sitede **Açık veri** sayfası bu arşivin özetini ve indirme bağlantılarını gösterir.

| Dosya | İçerik |
|---|---|
| `data/arsiv/YYYY-MM-DD.csv.gz` | O gün açık olan bütün teknik ilanlar: şirket, başlık, konum, ülke, alan, seviye, çalışma biçimi, istenen deneyim yılı, anılan derece, ücret aralığı, beceriler, bağlantı |
| `data/kayit.csv` | Görülen her ilanın ilk ve son görüldüğü gün (ilan ömrü, kapanma) |
| `data/seri.csv` | Gün × bölge × alan × beceri sayıları (zaman serisi) |
| `data/ozet.js` | Sitenin okuduğu günlük özet |
| `data/gundem.js` | Google Haberler (TR ve dünya) ile Hacker News'tan her sabah otomatik toplanan gündem ve lider açıklamaları |

Ek olgular (`collector/enrich.py`) kural tabanlıdır ve yalnızca ilanda açıkça yazanı okur: seviye başlıktan, çalışma biçimi konumdan, deneyim yılı "3+ years of experience" gibi kalıplardan, ücret "$120,000 – $160,000" gibi aralıklardan. Yazmıyorsa alan boş kalır. İlan metni saklanmaz. Ücret özetinde yalnızca ABD konumlu ve dolar yazan ilanlar kullanılır; Kanada, Avustralya ve Singapur'daki "$" kendi para birimi sayılır.

Arşiv 19 Aralık 2026'da başladı. O gün açık olan ilanların gerçek açılış günü bilinmez; zaman serisi ve ilan ömrü ikinci günden itibaren anlam kazanır.

## Ekip

Celal Bayar Üniversitesi Bilgisayar Mühendisliği öğrencileri.

| Kişi | Katkı |
|---|---|
| Miraç | Fikir, kullanıcı deneyimi ve arayüz, uzay teması ve portal geçişi, sorular ve hareketli çizimler, ilgi testi |
| Deniz | Veri hattı ve açık veri arşivi, yakınlık hesabı, makine öğrenmesi motoru, Skadi AI, meslek sayfaları, testler |

## Lisans ve kaynaklar

Kod [MIT lisansı](LICENSE) ile açıktır. Skadi'nin ürettiği veri (özetler, beceri sayıları, arşiv CSV'leri) CC BY 4.0 ile kullanılabilir. Üçüncü taraf veriler kendi lisanslarına tabidir: O*NET (CC BY 4.0), Wikimedia fotoğrafları (CC BY-SA 4.0), ilan başlıkları ve bağlantıları ilgili şirketlere aittir.

Çizimler, harita arka planı ve simge proje için kodla hazırlandı. İlan verisi şirketlerin herkese açık ilan sayfalarından alınır; her ilan kendi sayfasına bağlanır.

Paylaşımlar gömülmez; özet ve bağlantı gösterilir, kopyaları projede tutulmaz.
