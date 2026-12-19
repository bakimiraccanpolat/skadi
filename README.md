# Skadi

Gelecek kaygısı yaşayan üniversite öğrencileri için bir web uygulaması. Kaygıyı cevaplanabilir bir soruya, soruyu da bir saatlik küçük bir adıma çevirir.

CampusHack 2026 için Miraç ve Deniz tarafından geliştiriliyor.

![Skadi giriş ekranı](docs/giris.png)

## Problem

Biz de bilgisayar mühendisliği öğrencisiyiz. "Mezun olunca ne olacak?" sorusunu hem kendimizde hem başka bölümlerdeki arkadaşlarımızda görüyoruz.

| Bulgu | Kaynak |
|---|---|
| Öğrencilerin %46,6'sı mezun olduktan sonra 6 ayda iş bulacağından emin değil | [Youthall anketi, BirGün](https://www.birgun.net/haber/kriz-pahalilik-guvencesizlik-ulke-kaygi-cenneti-655296) |
| Lisans mezunlarının ilk işini bulması ortalama 14,2 ay sürüyor | [TÜİK 2025, Dünya](https://www.dunya.com/egitim/universite-mezununda-yeni-tablo-istihdam-dustu-ise-giris-suresi-uzadi-haberi-833425) |
| Ücretli çalışan lisans mezunlarının %56,7'si alanına uygun bir işte | [TÜİK 2025, Alomaliye](https://www.alomaliye.com/2026/07/23/yuksekogretim-istihdam-gostergeleri-2025/) |
| Dünyada her 3 gençten 2'si işini kaybetmekten endişeli | [ILO 2024](https://www.ilo.org/resource/article/global-employment-trends-youth-2024-figures) |

## Çözüm

1. **Açılış:** Sayfa boyunca arkada akan bir video ve tek bir cümle: "Haritasız başladın. Herkes öyle başladı."
2. **İki kapı:** "Mezun olunca beni ne bekliyor?" ve "Nereden başlamalıyım?" Öğrencilerin en çok sorduğu on soru bu iki başlığın içinde.
3. **Hareketli çizimler:** Her sorunun kodla çizilmiş kendi sahnesi var. Önce çizim, sonra veri.
4. **Portal:** Bir soruya tıklayınca sayfa girdap gibi içeri çekilir ve yalnızca o konunun grafikleri kalır. Her grafiğin altında kaynağı yazar.
5. **Gelişmeler:** Alanın içindekiler için haberler, yazılımcıların gerçek X paylaşımları ve yapay zekâyla yapılan anime sahneleri.

Kariyer siteleri çoğunlukla ilandan başlar ve uzun yazılarla anlatır. Skadi kaygıdan başlar, çizimle anlatır ve kimseyi başkasıyla karşılaştırmaz.

Skadi bir tedavi veya teşhis aracı değildir.

## Teknoloji

- **Site:** HTML, CSS ve JavaScript. Çatı veya paket kullanılmıyor.
- **Veri toplayıcı:** Python 3.12, yalnızca standart kütüphane.
- **Saklama:** Tarayıcının kendi belleği. Hesap ve sunucu yok, seçimler cihazdan çıkmaz. Gelişmeler bölümündeki paylaşımlar ve videolar X ile YouTube'dan yüklenir.

## Mimari

```
Lever, Greenhouse, Ashby (herkese açık ilan API'leri)
        |
collector/run.py      ilanları çeker, eler, becerileri bulur
        |
data/postings.csv     okunabilir veri
data/postings.js      sitenin okuduğu veri
        |
index.html + app.js   ekranlar ve hesap
```

| Dosya | Görevi |
|---|---|
| `content.js` | Sorular, metinler, haberler, paylaşım ve video listesi |
| `app.js` | Ekranlar, geçişler, yakınlık hesabı |
| `detail.js` | Portalın içindeki grafikler, kaynaklar, gömülü paylaşım ve videolar |
| `portal.js` | Sorunun içine giriş geçişi (WebGL) |
| `scenes.js` | Hareketli çizimler (SVG) |
| `world.js` | Arka plan videosu, yüklenmezse kodla çizilen bloklu dünya |
| `theme.js` | Renk ve biçim ayarları |
| `design.js` | Yalnızca yerelde görünen tasarım paneli |
| `collector/skills.py` | Beceri listesi ve tanıma kuralları |
| `collector/companies.json` | Taranan şirketler |

## Kurulum

Siteyi açmak için proje klasöründe:

```
python -m http.server 8787 --bind 127.0.0.1
```

Ardından tarayıcıda `http://127.0.0.1:8787` adresini açın.

İlan verisini yenilemek için (yaklaşık bir dakika):

```
python collector/run.py
```

## Veri

19 Aralık 2026 tarihli veride 46 şirketten 663 ilan var: 646 dünya, 17 Türkiye.

**Yakınlık** yüzdesi, bir alandaki ilanların istediği becerilerden ortalama kaçını bildiğinizdir. İşe alınma ihtimali değildir.

![Nasıl çalışır sayfası](docs/nasil.png)

### Sınırlar

- İlanlar bütün iş piyasasını temsil etmez, teknoloji şirketleri ağırlıktadır.
- Türkiye verisi yüzde vermek için çok az. Bu yüzden ilanlar liste olarak gösterilir.
- Beceriler kurallarla otomatik bulunur. **Doğruluk oranı henüz ölçülmedi.** Elle kontrol için 40 ilanlık örnek `data/dogrulama.csv` dosyasında.
- Veri şu an elle yenileniyor, otomatik güncelleme henüz yok.
- Yapay zekânın işe etkisini gösteren rakamlar ABD verisidir. Türkiye için aynı ölçümü bulamadık.
- Haberler ve paylaşımlar elle seçilir, kendiliğinden güncellenmez.
- İlan metinleri ve kişisel veri saklanmaz. Yalnızca başlık, şirket, konum, tarih, beceriler ve bağlantı tutulur.

## Ekip

| Kişi | Katkı |
|---|---|
| Miraç | Fikir, kullanıcı deneyimi, tasarım kararları |
| Deniz | Ürün taslağı, veri kaynakları araştırması |

Geliştirmede yapay zekâ kodlama aracı olarak Claude Code kullanıldı.

## Kaynaklar ve lisans

Arka plan videosu: GameplaysForFree (YouTube), "Minecraft Parkour 7 Minutes Free To Use Gameplay". Skadi resmî bir Minecraft ürünü değildir, Mojang veya Microsoft ile bağlantısı yoktur.

X paylaşımları ve YouTube videoları bu sitelerin kendi gömme araçlarıyla gösterilir, kopyaları projede tutulmaz. Hakları sahiplerine aittir.

Çizimler ve bloklu dünya sahnesi proje için kodla hazırlandı.
