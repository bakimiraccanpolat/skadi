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

1. **Giriş:** Bu alanı yakından bilen iki profesörün, kaynağı belli birer sözü.
2. **Kaygın:** Öğrenci kendisine en yakın cümleyi seçer ve sonraki adımını ne kadar net gördüğünü 1-10 arasında işaretler.
3. **Bir bakış:** Kısa bir cevap ve kaynaklı veriler görür.
4. **Küçük bir adım:** Merak ettiği bir konuyu bir saat dener, sonra aynı soruyu yeniden puanlar.
5. **Meraklısına:** İsterse bildiklerini gerçek iş ilanlarıyla karşılaştırır.

Kariyer siteleri çoğunlukla ilandan başlar ve öğrenciye eksiklerini gösterir. Skadi kaygıdan başlar, kimseyi başkasıyla karşılaştırmaz ve tek bir küçük adım önerir.

Skadi bir tedavi veya teşhis aracı değildir.

## Teknoloji

- **Site:** HTML, CSS ve JavaScript. Çatı veya paket kullanılmıyor.
- **Veri toplayıcı:** Python 3.12, yalnızca standart kütüphane.
- **Saklama:** Tarayıcının kendi belleği. Hesap ve sunucu yok, seçimler cihazdan çıkmaz.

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
| `content.js` | Metinler, sözler, kaynaklar |
| `app.js` | Ekranlar, geçişler, yakınlık hesabı |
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
- İlan metinleri ve kişisel veri saklanmaz. Yalnızca başlık, şirket, konum, tarih, beceriler ve bağlantı tutulur.

## Ekip

| Kişi | Katkı |
|---|---|
| Miraç | Fikir, kullanıcı deneyimi, tasarım kararları |
| Deniz | Ürün taslağı, veri kaynakları araştırması |

Geliştirmede yapay zekâ kodlama aracı olarak Claude Code kullanıldı.

## Kaynaklar ve lisans

Fotoğraflar: Jennifer 8. Lee, 2024 Nobel Ödülü konferansı, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.tr): [Daron Acemoğlu](https://commons.wikimedia.org/wiki/File:Daron_Acemoglu_at_2024_Nobel_Prize_Conference_4.jpg), [Geoffrey Hinton](https://commons.wikimedia.org/wiki/File:Geoffrey_Hinton_at_2024_Nobel_Prize_Conference_2.jpg). Ekran görüntülerindeki fotoğraf için de aynı lisans geçerlidir.

Sözler: Acemoğlu, [Gazete Oksijen](https://gazeteoksijen.com/bilim-ve-teknoloji/nobel-odullu-ekonomist-daron-acemoglu-yapay-zeka-verimlilikten-cok-guc-ve-serveti-merkezilestiriyor-280518). Hinton, [VnExpress](https://e.vnexpress.net/news/tech/personalities/godfather-of-ai-geoffrey-hinton-says-computer-science-degree-will-remain-valuable-4991596.html), İngilizceden çeviri.

Adı geçen kişilerin bu projeyle bağlantısı yoktur.
