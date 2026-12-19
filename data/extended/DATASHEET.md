# Skadi Veri Seti Kartı (Datasheet for Datasets)

Bu belge, Gebru ve ark. (2021) *"Datasheets for Datasets"* çerçevesini izleyerek Skadi açık teknoloji iş ilanları arşivinin kapsamını, üretim yöntemini, istatistiksel sınırlarını ve etik/hukuki çerçevesini belgeler.

## 1. Amaç ve Kapsam
- **Amaç:** Bilgisayar/yazılım mühendisliği öğrencileri, eğitimciler ve işgücü piyasası araştırmacıları için şirketlerin doğrudan kendi açık ilan panolarından türetilmiş, tekrarlanabilir, şeffaf ve günlük güncellenen bir teknik beceri ve ilan arşivi sunmak.
- **Kapsam:** Herkese açık şirket kariyer panoları (`collector/companies.json`). Greenhouse, Lever, Ashby, Recruitee ve SmartRecruiters JSON uç noktaları, Personio XML akışları ve Baykar'ın kamuya açık ilan panosu. [SmartRecruiters Posting API](https://developers.smartrecruiters.com/docs/endpoints), [Personio XML yayını](https://support.personio.de/hc/en-us/articles/207576365-Integrate-jobs-from-Personio-into-your-website-via-XML), [Baykar kariyer](https://kariyer.baykartech.com/tr/acik-pozisyonlar/).
- **Kapsam dışı:** Üçüncü parti iş ilanı toplayıcıları (LinkedIn, Kariyer.net, Indeed vb.) taranmaz; giriş duvarı veya anti-bot koruması aşılmaz.

## 2. Veri Yapısı ve Dosyalar
Makinece okunabilir tam şema `data/datapackage.json`, her üretimin dosya bazlı SHA-256 doğrulama özetleri ise `data/manifest.json` içindedir.

| Dosya | İçerik | Kullanım |
|---|---|---|
| `data/arsiv/YYYY-MM-DD.csv.gz` | O gün açık tüm teknik ilanlar ve çıkarılan 20 olgu sütunu | Kesit (cross-sectional) ve panel analizi |
| `data/kayit.csv` | Her ilanın ilk ve son görüldüğü gün (`id` = URL SHA-1 ilk 12 hane) | İlan ömrü (duration) ve kapanma analizi |
| `data/seri.csv` | Gün × bölge × alan × beceri sayıları (uzun biçim) | Zaman serisi analizi |
| `data/istatistik.csv` | Bölge × alan × beceri payları ve **Wilson %95 güven aralıkları** | İstatistiksel çıkarım ve karşılaştırma |
| `data/kanit.csv` / `kanit.js` | 2 bölge × 12 alan kesiti × 3 ilan grubu × 111 beceri. Paydalar, beceri geçen ilanlar, şirket sayısı, Wilson aralığı, eşit şirket ağırlıklı pay, arayüzde ilan bağlantıları | Öğrenci ve araştırmacı için karşılaştırma |
| `data/kaynak_durumu.csv` | Yapılandırılan her panonun erişim durumu, arşive ve eşleştirmeye giren ilanlar | Toplama kapsamının denetimi |
| `data/onet-yetkinlik.csv`, `data/onet-yazilim.csv`, `data/onet.js` | O*NET 31.1'den seçili 8 SOC mesleğine ait 1.088 yetkinlik/bilgi ölçümü ve 1.934 yazılım bağlantısı | ABD mesleki referansı, günlük ilana ek bağımsız veri kaynağı |
| `data/ai_analiz.json` / `ai_analiz.js` | Beceri birliktelik ağı (NPMI/Lift), alan imza becerileri, öğrenci öğrenme yolları ve GroupKFold CV'li Bernoulli Naive Bayes modeli | Çevrimdışı açıklanabilir ML çıkarımı ve beceri grafı analizi |
| `data/postings.csv` / `postings.js` | Eşleştirme ve Beceri Endeksi örneklemi (≥3 beceri, dünya kotası ≤60, kıdemli hariç) | Öğrenci/giriş seviyesi beceri analizi |
| `data/dogrulama.csv` | Bölge × alan tabakalı 40 ilanlık insan doğrulama kuyruğu | Precision/Recall/F1 ve Cohen's κ ölçümü (`collector/degerlendir.py`) |
| `data/manifest.json` | Üretim UTC zamanı, Python sürümü, pano hata sayısı ve SHA-256 özetleri | Bütünlük ve tekrarlanabilirlik doğrulaması |

## 3. Toplama, Temizleme ve Çıkarım Metodolojisi
1. **Tekilleştirme:** İlanlar benzersiz URL üzerinden tekilleştirilir.
2. **Alan sınıflandırması (`collector/skills.py`):** Başlığa dayalı sıralı düzenli ifadelerle 11 bilişim alanından birine atanır. Genel mühendis ve kalite başlıklarında ayrıca yazılım bağlamı aranır. Satış, İK, hukuk, finans, yönetici ve bilişim dışı mühendislik başlıklarının önemli bir kısmı elenir.
3. **Beceri çıkarımı ve tanıtım metni (boilerplate) temizliği:** 111 becerilik kapalı sözlük uygulanır. Bir şirketin teknik olmayan ilanlarının >%50'sinde veya örneklenen tüm ilanlarının ≥%80'inde geçen beceriler şirket tanıtım metni kabul edilerek o şirket için hariç tutulur. Bu sezgisel filtre gerçek ortak becerileri de eleyebilir; beceri sayıları metinde tanınan terimleri ölçer.
4. **Olgu çıkarımı (`collector/enrich.py`):** Yalnızca ilanda açıkça yazan ifadeler okunur; tahmin/imputasyon yapılmaz:
   - **Ülke:** 54 ülke için kelime sınırlı (`\b`) şehir/ülke kuralı (tanınmayanlar boş bırakılır; `ozet.js` içinde `countryCount` ve `missingness.ulke` raporlanır).
   - **Çalışma biçimi:** `uzaktan`, `hibrit`, veya boş (`belirtilmemiş`).
   - **Deneyim yılı:** Metindeki en düşük açık yıl sayısı (0–15 aralığı). Birden çok deneyim şartı veya tercih bulunabilir; sayı genel işe giriş eşiği olarak yorumlanmamalıdır.
   - **Derece:** Anılan en düşük derece (`lisans`, `yüksek lisans`, `doktora`) ve *"veya dengi deneyim"* kabulü.
   - **Ücret:** Yıllık brüt aralıklar (15.000–1.000.000 bandı); `ozet.js` ücret medyanı ve çeyrekleri (p25, p75) karşılaştırılabilirlik için **yalnızca ABD konumlu USD** ilanlardan hesaplanır.
5. **Kesinti koruması:** Bir şirketin panosu o gün hata verirse (`failedCompanies`), o şirketin bir önceki gün görülen ilanları yanlışlıkla "kapanan" (`closed`) sayılmaz. Tüm panoların >%35'i hata verirse veya örneklem öncekinin %60'ının altına düşerse yazma durdurulur.
6. **İlan kesitleri:** `all` arşivdeki tüm teknik ilanları, `entry` başlığında staj/giriş seviyesi işareti bulunan ve kıdem işareti bulunmayan ilanları, `matching` Skadi'nin en az 3 beceri ve dünya kotası/yaş/kıdem filtreleri uygulanmış eşleştirme kümesini ifade eder. Her oran kendi kesitinin paydasıyla hesaplanır. Arşivde ilan açık olduğu sürece yaş sınırı yoktur.
7. **Şirket yoğunlaşması:** Eşit şirket ağırlıklı beceri payı, her şirketin kendi ilanları içindeki beceri payının şirketler arasında basit ortalamasıdır. İlan ağırlıklı payla farkı, büyük panoların sonuç üzerindeki etkisini gösterir. Wilson aralığı bağımsız binom varsayımına dayanır; kümeli gözlemler, sınıflandırma hatası ve örnekleme yanlılığını içermez. Sıfır paydalarda oran boştur.

## 4. Seçim Yanlılığı ve Sınırlılıklar (Akademik Uyarılar)
- **Örnekleme çerçevesi yanlılığı:** Veri seti küresel teknoloji/SaaS/oyun/fintech şirketlerini aşırı, geleneksel KOBİ'leri ve kamu kurumlarını eksik temsil eder. Sonuçlar *tüm ulusal iş piyasasına* değil, *izlenen ATS panolarına* genellenmelidir.
- **Türkiye alt örneklemi:** Türkiye odaklı panolar ve Türkiye olarak tanınan ilan konumları dahil edilir. Baykar'ın panosunda ilan bazlı şehir/işyeri konumu bulunmadığında bu durum `konum` alanında işaretlenir; ülke grubu işverenin yerel işe alım panosuna dayanır. Bu kaynağın staj ağırlığı bölge paylarını etkileyebilir. Diğer grup da konumu bilinmeyen ilanları içerebilir. Küçük hücrelerde (n < 30) arayüz yalnız sayıları gösterir.
- **Kural tabanlı çıkarım ve ML sınırları:** Kapalı 111 beceri listesi dışındaki niş araçlar sayılmaz; kaçan beceriler (false negative) ve yanlış eşleşmeler (false positive) `data/dogrulama.csv` + `collector/degerlendir.py` ile ölçülebilir. Önceki 30 ilanlık ölçüm güncel sözlüğü doğrulamaz. `ai_analiz.json` içindeki Bernoulli Naive Bayes modeli kural tabanlı alan etiketleri üzerinde şirket bazlı `GroupKFold` ile değerlendirilir; model performansı (accuracy, macro-F1, Brier skoru) hem bu etiket gürültüsüne hem sınıf dengesizliğine tabidir.
- **Sürümler ve zaman serisi:** Pano sayısı ve beceri sözlüğü değiştiğinde toplam sayılar ve paylar da değişebilir. Piyasa trendi değerlendirmek için aynı pano ve sözlük sürümünden ölçümler karşılaştırılmalıdır.

### O*NET dış referansı

`collector/onet.py` ile O*NET 31.1 Essential Skills, Transferable Skills, Knowledge ve Software Skills dosyaları indirildi. Ham puan, orijinal İngilizce ad, ölçek, N, standart hata, güven aralığı, bastırma işareti, ölçüm tarihi ve veri kaynağı olduğu gibi korunur. `onet.js` kaynakların SHA-256 özetlerini ve 11 Skadi yolunun 8 O*NET mesleğiyle yaklaşık eşleştirmesini tutar. Önem puanı 1–5 ölçeğidir; arayüzde yalnız bastırılması önerilmeyen önem puanları sıralanır. Bazı Skadi dalları aynı geniş meslek sınıfına karşılık gelir. Yazılım talep işareti O*NET'in kendi ABD verisinden gelir ve Skadi ilan sıklığıyla birleştirilmez.

Kaynak ve lisans: O*NET 31.1 Database, U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). SOC süzme, Skadi alan eşleştirmesi, sıralama ve arayüzdeki Türkçe karşılıklar bu proje tarafından eklendi. [Veritabanı](https://www.onetcenter.org/database.html) · [CC BY 4.0 lisansı](https://creativecommons.org/licenses/by/4.0/) · [O*NET kaynak lisansı](https://www.onetcenter.org/license_db.html).
- **Sol sansürleme (left-censoring):** Arşivin ilk gününde açık görülen ilanların gerçek yayın tarihleri arşiv başlangıcından eski olabilir; ilan ömrü analizlerinde ilk gün gözlemleri sol-sansürlü kabul edilmelidir.

## 5. Gizlilik ve Telif
- Hiçbir kişisel veri (PII — aday, işe alımcı adı, e-posta, telefon) toplanmaz veya saklanmaz.
- İlanların tam gövde metinleri diske yazılmaz; yalnızca yapılandırılmış olgular ve ilanın orijinal herkese açık URL'si saklanır.

## 6. Atıf
Akademik atıf bilgileri için repo kökündeki `CITATION.cff` dosyasını kullanın.
