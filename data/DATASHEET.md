# Skadi Veri Seti Kartı (Datasheet for Datasets)

Bu belge, Gebru ve ark. (2021) *"Datasheets for Datasets"* çerçevesini izleyerek Skadi açık teknoloji iş ilanları arşivinin kapsamını, üretim yöntemini, istatistiksel sınırlarını ve etik/hukuki çerçevesini belgeler.

## 1. Amaç ve Kapsam
- **Amaç:** Bilgisayar/yazılım mühendisliği öğrencileri, eğitimciler ve işgücü piyasası araştırmacıları için şirketlerin doğrudan kendi açık ilan panolarından türetilmiş, tekrarlanabilir, şeffaf ve günlük güncellenen bir teknik beceri ve ilan arşivi sunmak.
- **Kapsam:** Herkese açık ATS (Applicant Tracking System) JSON uç noktaları sunan teknoloji şirketleri (`collector/companies.json`: Greenhouse, Lever, Ashby, Recruitee ve Türkiye için SmartRecruiters). 20 Aralık 2026'dan beri Türkiye için ayrıca Workable'ın herkese açık iş aramasının kullandığı JSON uç noktası (`jobs.workable.com/api/v1/jobs`, `location=Turkey`) sorgulanır: yalnızca ana konumu Türkiye olan ilanlar alınır, aynı şirketin aynı başlıklı kopyaları tekilleşir. Workable'ın robots.txt dosyası arama sayfalarını kısıtlar ve `ai-train=no` der; bu nedenle istekler günde bir kez ve düşük hızla atılır, Workable ilanları ML modelinin eğitiminde kullanılmaz. Workable'dan gelen işverenlerin bir kısmı aracı/işe alım firmasıdır.
- **Kapsam dışı:** Üçüncü parti iş ilanı toplayıcıları (LinkedIn, Kariyer.net, Indeed vb.) taranmaz; giriş duvarı veya anti-bot koruması aşılmaz.

## 2. Veri Yapısı ve Dosyalar
Makinece okunabilir tam şema `data/datapackage.json`, her üretimin dosya bazlı SHA-256 doğrulama özetleri ise `data/manifest.json` içindedir.

| Dosya | İçerik | Kullanım |
|---|---|---|
| `data/arsiv/YYYY-MM-DD.csv.gz` | O gün açık tüm teknik ilanlar ve çıkarılan 20 olgu sütunu | Kesit (cross-sectional) ve panel analizi |
| `data/kayit.csv` | Her ilanın ilk ve son görüldüğü gün (`id` = URL SHA-1 ilk 12 hane) | İlan ömrü (duration) ve kapanma analizi |
| `data/seri.csv` | Gün × bölge × alan × beceri sayıları (uzun biçim) | Zaman serisi analizi |
| `data/istatistik.csv` | Bölge × alan × beceri payları ve **Wilson %95 güven aralıkları** | İstatistiksel çıkarım ve karşılaştırma |
| `data/ai_analiz.json` / `ai_analiz.js` | Beceri birliktelik ağı (NPMI/Lift), alan imza becerileri, öğrenci öğrenme yolları ve GroupKFold CV ile ölçülen alan tahmin modeli (Bernoulli Naive Bayes + çok sınıflı lojistik regresyon ortalaması) | Çevrimdışı açıklanabilir ML çıkarımı ve beceri grafı analizi |
| `data/postings.csv` / `postings.js` | Eşleştirme ve Beceri Endeksi örneklemi (≥3 beceri, dünya kotası ≤60, kıdemli hariç) | Öğrenci/giriş seviyesi beceri analizi |
| `data/dogrulama.csv` | Bölge × alan tabakalı 40 ilanlık doğrulama kuyruğu (şu an tek etiketleyici yapay zekâ; ikinci, insan etiketleyici yol haritasında) | Precision/Recall/F1 ve Cohen's κ ölçümü (`collector/degerlendir.py`) |
| `data/manifest.json` | Üretim UTC zamanı, Python sürümü, pano hata sayısı ve SHA-256 özetleri | Bütünlük ve tekrarlanabilirlik doğrulaması |

## 3. Toplama, Temizleme ve Çıkarım Metodolojisi
1. **Tekilleştirme:** İlanlar benzersiz URL üzerinden tekilleştirilir.
2. **Alan sınıflandırması (`collector/skills.py`):** Başlığa dayalı sıralı düzenli ifadelerle 11 teknik alandan birine (`web`, `backend`, `frontend`, `ai`, `veri`, `guvenlik`, `devops`, `mobil`, `oyun`, `qa`, `gomulu`) atanır; satış, İK, hukuk, finans, yönetici ve donanım/mekanik mühendislik başlıkları elenir.
3. **Beceri çıkarımı ve tanıtım metni (boilerplate) temizliği:** 70 becerilik kapalı sözlük uygulanır. Bir şirketin teknik olmayan ilanlarının >%50'sinde veya örneklenen tüm ilanlarının ≥%80'inde geçen **cümleler** şirket tanıtım metni kabul edilerek o şirketin ilan metinlerinden çıkarılır; beceri çıkarımı kalan metin ve ilan başlığı üzerinde yapılır. Beceri bütünüyle silinmez, yalnızca tanıtım cümlesinden gelen geçişi sayılmaz.
4. **Olgu çıkarımı (`collector/enrich.py`):** Yalnızca ilanda açıkça yazan ifadeler okunur; tahmin/imputasyon yapılmaz:
   - **Ülke:** 54 ülke için kelime sınırlı (`\b`) şehir/ülke kuralı (tanınmayanlar boş bırakılır; `ozet.js` içinde `countryCount` ve `missingness.ulke` raporlanır).
   - **Çalışma biçimi:** `uzaktan`, `hibrit`, veya boş (`belirtilmemiş`).
   - **Deneyim yılı:** Metindeki en düşük açık yıl sayısı (1–15 aralığı).
   - **Derece:** Anılan en düşük derece (`lisans`, `yüksek lisans`, `doktora`) ve *"veya dengi deneyim"* kabulü.
   - **Ücret:** Yıllık brüt aralıklar (15.000–1.000.000 bandı); `ozet.js` ücret medyanı ve çeyrekleri (p25, p75) karşılaştırılabilirlik için **yalnızca ABD konumlu USD** ilanlardan hesaplanır.
5. **Kesinti koruması:** Bir şirketin panosu o gün hata verirse (`failedCompanies`), o şirketin bir önceki gün görülen ilanları yanlışlıkla "kapanan" (`closed`) sayılmaz. Tüm panoların >%35'i hata verirse veya örneklem öncekinin %60'ının altına düşerse yazma durdurulur.

## 4. Seçim Yanlılığı ve Sınırlılıklar (Akademik Uyarılar)
- **Örnekleme çerçevesi yanlılığı:** Veri seti küresel teknoloji/SaaS/oyun/fintech şirketlerini aşırı, geleneksel KOBİ'leri ve kamu kurumlarını eksik temsil eder. Sonuçlar *tüm ulusal iş piyasasına* değil, *izlenen ATS panolarına* genellenmelidir.
- **Türkiye alt örneklemi:** Türkiye'deki büyük kurumsal işverenlerin önemli kısmı açık ATS JSON API'si kullanmadığı için Türkiye alt örneklemi küresel sete göre küçüktür. Küçük hücrelerde (n < 30) nokta tahmini yerine `istatistik.csv`'deki **Wilson %95 güven aralıkları** dikkate alınmalıdır.
- **Kural tabanlı çıkarım ve ML sınırları:** Kapalı 70 beceri listesi dışındaki niş araçlar sayılmaz; kaçan beceriler (false negative) ve yanlış eşleşmeler (false positive) `data/dogrulama.csv` + `collector/degerlendir.py` ile periyodik olarak ölçülmelidir. 19 Aralık 2026 ölçümü (40 ilan, yapay zekâ ile tek etiketleyici): alan %95 (κ 0,945), beceri P %96,6 / R %97,4 (sözlük içi); ayrıntı `data/kontrol.md`. `ai_analiz.json` içindeki Bernoulli Naive Bayes modeli kural tabanlı alan etiketleri üzerinde şirket bazlı `GroupKFold` ile değerlendirilir; model performansı (accuracy, macro-F1, Brier skoru) hem bu etiket gürültüsüne hem sınıf dengesizliğine tabidir.
- **Sol sansürleme (left-censoring):** Arşivin ilk gününde açık görülen ilanların gerçek yayın tarihleri arşiv başlangıcından eski olabilir; ilan ömrü analizlerinde ilk gün gözlemleri sol-sansürlü kabul edilmelidir.

## 5. Gizlilik ve Telif
- Hiçbir kişisel veri (PII — aday, işe alımcı adı, e-posta, telefon) toplanmaz veya saklanmaz.
- İlanların tam gövde metinleri diske yazılmaz; yalnızca yapılandırılmış olgular ve ilanın orijinal herkese açık URL'si saklanır.

## 6. Atıf
Akademik atıf bilgileri için repo kökündeki `CITATION.cff` dosyasını kullanın.
