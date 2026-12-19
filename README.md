# Skadi

Gelecek kaygısı yaşayan bilişim öğrencileri için açık kaynak bir web uygulaması. Bildiğin becerileri şirketlerin bugün açık olan gerçek iş ilanlarıyla karşılaştırır. Hangi alana ne kadar yakın olduğunu ve bu hafta öğrenmen gereken tek beceriyi söyler.

CampusHack 2026 için Miraç ve Deniz tarafından geliştirildi.

![Skadi açılış ekranı](docs/giris.jpg)

## Jüri için 60 saniyelik tur

1. Açılışta **Örnekle dene** bağlantısına dokunun. Python, Git ve SQL bilen bir öğrencinin altı alana yakınlığını karşılaştırın.
2. **Bu sonucu paylaş** ile aynı sonucu açan bağlantıyı alın. Seçimler bağlantının `#` kısmında kalır.
3. **Adımımı göster** ile yakınlığı en çok artıran beceriyi ve bir saatlik denemeyi görün.
4. Skadi simgesiyle ana sayfaya dönüp **Meslekleri keşfet** düğmesine dokunun. Bir meslek seçerek ABD büyüme ve ücret verisini, en çok istenen becerileri ve Türkiye ilanlarını inceleyin.
5. **Keşfet** menüsünden bir soru seçin. İstihdam verileri, alanlara göre beceriler ve sektördeki gelişmeler ilgili grafiklerin altında kaynaklarıyla yer alır.

## Problem

Biz de bilgisayar mühendisliği öğrencisiyiz. "Mezun olunca ne olacak?" sorusunu hem kendimizde hem başka bölümlerdeki arkadaşlarımızda görüyoruz. Öğrenciler ne öğrenmeleri gerektiğini sosyal medyadaki başarı hikâyelerinden ve birbirini tutmayan tavsiyelerden çıkarmaya çalışıyor.

| Bulgu | Kaynak |
|---|---|
| Bilişim lisans mezunlarının kayıtlı istihdam oranı %76,7 (bütün lisans: %73,9); ilk işe giriş 11,4 ay (bütün lisans: 14,2); alanıyla uyumlu işte çalışan %56,1 | [TÜİK 2025, Ekonomist](https://www.ekonomist.com.tr/egitim/tuik-verileri-aciklandi-en-hizli-is-bulan-ve-en-cok-kazandiran-bolumler-belli-oldu-77098) |
| ABD'de 2025–35 büyümesi: veri bilimciler %35, bilgi güvenliği analistleri %21, yazılım geliştiriciler %10; bütün meslekler %3 | [BLS Meslek Görünümü El Kitabı](https://www.bls.gov/ooh/) |
| Öğrencilerin %46,6'sı mezun olduktan sonra 6 ayda iş bulacağından emin değil | [Youthall anketi, BirGün](https://www.birgun.net/haber/kriz-pahalilik-guvencesizlik-ulke-kaygi-cenneti-655296) |
| Lisans mezunlarının ilk işini bulması ortalama 14,2 ay sürüyor | [TÜİK 2025, Dünya](https://www.dunya.com/egitim/universite-mezununda-yeni-tablo-istihdam-dustu-ise-giris-suresi-uzadi-haberi-833425) |
| Ücretli çalışan lisans mezunlarının %56,7'si alanına uygun bir işte | [TÜİK 2025, Alomaliye](https://www.alomaliye.com/2026/07/23/yuksekogretim-istihdam-gostergeleri-2025/) |
| Dünyada her 3 gençten 2'si işini kaybetmekten endişeli | [ILO 2024](https://www.ilo.org/resource/article/global-employment-trends-youth-2024-figures) |

## Çözüm

0. **Mesleğini seç.** Açılışta önce bölümünü (bu prototipte bilgisayar mühendisliği ve yakın bölümler), sonra bilgisayar mühendisliğinden açılan altı meslekten birini seçersin: yazılım geliştirici, veri bilimci, yapay zekâ mühendisi, siber güvenlik uzmanı, DevOps/bulut mühendisi, mobil ve oyun geliştirici. Kararsızsan hepsini bir tabloda yan yana görürsün: ABD'de 2025–35 büyümesi ve medyan ücret (BLS), dünya ve Türkiye ilan sayısı, yeni mezun ilanlarının payı, en çok istenen beceriler.
1. **Bildiklerini seç.** Derste görüp küçük bir şey yapabildiğin becerileri işaretlersin. Hesap açman gerekmez.
2. **Gerçek ilanlarla karşılaştır.** Her alanın (web, veri, yapay zekâ, siber güvenlik, DevOps, mobil) ilanlarının istediği becerilerin ne kadarını bildiğini görürsün.
3. **Tek bir adım al.** Yakınlığını en çok artıracak beceriyi ve onu bir saatte denemenin yolunu söyleriz.
4. **Keşfet.** Ana sayfadaki üç kapı ("Mezun olunca beni ne bekliyor?", "Nereden başlamalıyım?", "Yazılım dünyasında neler oluyor?") girdap geçişiyle o konunun kaynaklı grafiklerine açılır: TÜİK istihdam rakamları, alan–beceri ısı haritası, giriş seviyesi ilanlardaki değişim, GitHub ve Stack Overflow verileri.

Bunların yanında:

- **Meslek sayfası:** Her meslek için istatistik kutuları, en çok istenen 15 beceri, bildiklerinle yakınlığın, bir saatlik deneme, Türkiye'deki açık ilanlar ve kaynaklar.
- Üst menüdeki duraklatma düğmesi gökyüzü hareketini durdurur ve portal geçişini atlar. Cihazın hareket azaltma ayarı açıksa site bunu otomatik uygular.

- **Beceri Endeksi:** Piyasanın genel resmi. En çok istenen 25 beceri, alanlara göre ilan sayıları, beceri grupları, Dünya–Türkiye karşılaştırması ve sıralanabilir, aranabilir bir tablo. Bölge, alan ve "yalnızca yeni mezun" süzgeçleri bütün grafikleri birlikte değiştirir. Seçtiğin beceriler grafiklerde ✓ ile işaretlenir. 30 ilanın altındaki seçimlerde yüzde yerine ilan sayısı gösterilir.
- **Türkiye'deki açık ilanlar:** Alana ve yeni mezuna açık olup olmamasına göre süzülebilir. Bildiğin beceriler ilanlarda işaretlenir.
- **Sekiz soru:** Öğrencilerin en çok sorduğu sorular, kodla çizilmiş hareketli sahnelerle ve kaynaklı rakamlarla.
- **Kaygını adım adım ele al:** Kaygı cümleni seçersin, kısa bir cevap okursun, bir saatlik deneme yaparsın. Başta ve sonda ne kadar net hissettiğini karşılaştırırsın.

Skadi bir tedavi veya teşhis aracı değildir.

### Neden bu çözüm?

| | Gerçek ilan verisi | Sana özel | Ne öğreneceğini söyler | Kaynağını gösterir |
|---|:-:|:-:|:-:|:-:|
| İlan siteleri (Kariyer.net, LinkedIn) | ✓ | | | ✓ |
| Yol haritaları (roadmap.sh gibi) | | | ✓ | ✓ |
| Genel amaçlı sohbet botları | | ✓ | ✓ | |
| Kariyer merkezi, danışman | | ✓ | ✓ | |
| **Skadi** | ✓ | ✓ | ✓ | ✓ |

- **Önerinin doğruluğu:** Yakınlık, ilan başına "istenen becerilerin kaçını biliyorsun" oranının ortalamasıdır. Bu yüzden her becerinin katkısı ayrı ayrı toplanır. Katkısı en büyük beceriyi önermek tahmin değil, kesin en iyi seçimdir. İlk *k* beceri de *k* becerilik bütün seçenekler arasında en iyisidir (`app.js` içindeki `gains`).
- **Hafiflik:** Çatı, paket, sunucu ya da hesap yok. Site tek bir statik klasördür ve ilk açılıştan sonra internet olmadan da çalışır.
- **Gizlilik:** Seçimler yalnızca tarayıcıda saklanır, hiçbir yere gönderilmez.

## Teknoloji

- **Site:** HTML, CSS ve JavaScript. Çatı veya paket kullanılmıyor. Yıldızlar tarayıcıda çiziliyor. Gezegenler ve ufuk yerel WebP dosyalarından yükleniyor.
- **Çevrimdışı:** Service worker ve web uygulama bildirimi (manifest). Telefona uygulama gibi eklenebilir.
- **Veri toplayıcı:** Python 3.12, yalnızca standart kütüphane.
- **Otomasyon:** GitHub Actions ilan verisini her gün yeniler (`.github/workflows/veri.yml`).
- **Saklama:** Tarayıcının kendi belleği. Hesap ve sunucu yok.

## Mimari

```
Lever, Greenhouse, Ashby, Recruitee (şirketlerin kendi herkese açık ilan API'leri)
        |
collector/run.py      her gün GitHub Actions ile çalışır: ilanları çeker, eler, becerileri bulur
        |
data/postings.csv     okunabilir veri
data/postings.js      sitenin okuduğu veri
        |
index.html + app.js   ekranlar ve yakınlık hesabı (tamamen tarayıcıda)
        |
sw.js                 son kopyayı saklar, internet yokken de açılır
```

| Dosya | Görevi |
|---|---|
| `content.js` | Sorular, metinler, kaynaklar, haberler, karşılaştırma tablosu |
| `detail.js` | Kapıların içindeki ayrıntılı grafikler ve kaynak listesi |
| `app.js` | Ekranlar, geçişler, yakınlık hesabı |
| `scenes.js` | Hareketli çizimler (SVG) |
| `endeks.js` | Beceri Endeksi: grafikler, süzgeçler, tablo |
| `portal.js` | Sorunun içine giriş geçişi (WebGL girdap) |
| `uzay.js`, `uzay.css` | Yıldızlar, takımyıldız etkileşimi, hareket ayarı ve ekran düzeni |
| `map.js` | İsteğe bağlı harita arka planı |
| `theme.js` | Renk ve biçim ayarları |
| `design.js` | Yalnızca yerelde görünen tasarım paneli |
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

İlan verisini elle yenilemek için (yaklaşık bir dakika):

```
python collector/run.py
```

Yeni veri öncekinin %60'ından küçük gelirse (örneğin bir kaynak çalışmıyorsa) dosya yazılmaz. Yine de yazmak için `--zorla` ekleyin.

## Veri

19 Aralık 2026 [arşiv özetinde](data/ozet.js) 112 şirketten 5.813 teknik ilan var. [Eşleştirme örnekleminde](data/postings.csv) ise 100 şirketten 1.298 ilan bulunuyor. Bunların 1.255’i dünya, 43’ü Türkiye ilanı. Arşivdeki 48 Türkiye ilanından en az 3 beceri belirlenebilenler eşleştirmeye giriyor.

- Kaynak yalnızca şirketlerin kendi ilan sayfaları (Lever, Greenhouse, Ashby, Recruitee). Kariyer.net, LinkedIn gibi ilan siteleri kullanım şartları ve veritabanı hakları nedeniyle kazınmıyor.
- Dünya setinde kıdemli ve yönetici ilanları çıkarılır, şirket başına en çok 60 ilan alınır, bir yıldan eski ilanlar alınmaz.
- Türkiye setinde tarih sınırı yok, çünkü oyun stüdyoları aynı ilanı yıllarca açık tutuyor. Şu an açık olan ilan alınır.

**Yakınlık** yüzdesi, bir alandaki ilanların istediği becerilerden ortalama kaçını bildiğinizdir. İşe alınma ihtimali değildir.

![Beceri Endeksi](docs/endeks.jpg)

![Türkiye'deki açık ilanlar](docs/turkiye.jpg)

### Rakam denetimi

Sitedeki elle yazılmış her rakam 19 Aralık 2026'da kaynağından tekrar okundu.

| Rakam | Kaynak | Durum |
|---|---|---|
| Lisans istihdamı %73,9 (2024: %75,0), ilk iş 14,2 ay, alan uyumu %56,7 | Alomaliye ve Cumhuriyet, TÜİK 2025 | Doğrulandı |
| Lisans istihdamı 2022 %75,1, 2023 %75,6 | Dünya Gazetesi, TÜİK | Doğrulandı |
| Alanlara göre istihdam ve ilk iş süresi (sağlık, mühendislik, bilişim, eğitim, iş-yönetim-hukuk, hizmetler) | Alomaliye, Dünya | Doğrulandı |
| Bilgisayar mühendisliği %80,8, 11,2 ay | Tercih Rehberim, TÜİK 2025 bölüm geneli | İkincil kaynak; haberlerde yalnızca alan düzeyi var. Sitede yıldızla işaretli |
| Yazılım ilanlarında en çok 2 yıl deneyim isteyenler %19,3 → %14,1 | Fortune, Burning Glass Institute | Doğrulandı |
| GitHub: 17,9 milyar push, ajanla başlatılan PR'lar %17 → %40+ | GitHub Octoverse 2026 | Doğrulandı |
| Yapay zekâya doğrulayabildiğinde güvenenler %48 | Stack Overflow 2026 | Doğrulandı |
| %46,6 emin değil (2.763 üniversite öğrencisi) | Youthall, BirGün | Doğrulandı |
| ABD 2025–35 büyüme ve medyan ücretler | BLS Meslek Görünümü El Kitabı | Doğrulandı |

### Sınırlar

- İlanlar bütün iş piyasasını temsil etmez, teknoloji şirketleri ağırlıktadır.
- Türkiye verisi yüzde vermek için çok az (her alanda 30'dan az ilan). Bu yüzden ilanlar liste olarak gösterilir. Türkiye ilanları çoğunlukla İstanbul'daki teknoloji ve oyun şirketlerinden geliyor.
- Beceriler kurallarla otomatik bulunur. 30 ilanlık bir kontrolde bulunan 168 becerinin 161'i (%96) doğruydu, alan 30 ilanın 26'sında doğruydu. **Kaçan beceriler ölçülmedi.** Ayrıntı: [`data/kontrol.md`](data/kontrol.md). Elle kontrol için 40 ilanlık örnek `data/dogrulama.csv` dosyasında.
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

| Kişi | Katkı |
|---|---|
| Miraç | Fikir, kullanıcı deneyimi, sorular ve hareketli çizimler |
| Deniz | Veri hattı, yakınlık hesabı, doğruluk kontrolü, ürün akışı |

## Lisans ve kaynaklar

Çizimler, harita arka planı ve simge proje için kodla hazırlandı. İlan verisi şirketlerin herkese açık ilan sayfalarından alınır; her ilan kendi sayfasına bağlanır.

Paylaşımlar gömülmez; özet ve bağlantı gösterilir, kopyaları projede tutulmaz.
