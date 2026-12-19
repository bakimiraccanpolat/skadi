# Dış işgücü kanıtı ve akademik sınıflandırma

19 Aralık 2026 derlemesi. Günlük Skadi ilan örneklemiyle dış veriler ayrı katmanlardır.

## Kaynak katmanları

- **Rapor ve araştırma:** `research.json` her çalışmanın birincil bağlantısını, kurumunu, yayın ve ölçüm dönemini, örneklem kapsamını, yöntemini, bulgusunu, metriğin paydasını ve yorum sınırını taşır. Güncel IMF WP/26/220 (700 milyon+ çevrimiçi ilan, 110 ekonomi), WEF 2027 (24 milyon+ temsil edilen çalışan), Burning Glass Institute'nin iki çalışması ve Indeed bu katmanda yer alır. Kamuya açık rapor sonuçlarının Türkçe açıklamaları Skadi tarafından yazılmıştır. Ham dış iş ilanları indirilmedi. Toplam kaynak sayıları birbirine eklenemez.
- **Meslek verisi:** USDOL/ETA O*NET 31.1, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [kaynak arşivi](https://www.onetcenter.org/database.html). `onet-yetkinlik.csv`, 8 SOC mesleğinde önem (IM, 1–5) ve düzey (LV, 0–7) puanlarını, N, standart hata, güven aralığı ve ölçüm tarihini korur. Skadi'nin 11 alanı ile SOC eşleşmesi yaklaşık; bazı alanlar aynı geniş mesleğe eşlenir. Belirsiz veya ilgisiz puanlar UI'da çıkarılır fakat CSV'de kalır. `onet-yazilim.csv` yazılım örneği, orijinal kategorisi ve "Hot Technology"/"In Demand" işareti içerir.
- **BLS:** [Skills Data](https://www.bls.gov/emp/data/skills-data.htm) ve [Top skills by detailed occupation](https://www.bls.gov/emp/tables/top-skills-by-detailed-occupation.htm). `bls-skills.json` seçilmiş 8 geniş mesleğin 2025 istihdamı, 2035 projeksiyonu, yıllık ortalama açıkları, medyan ücret ve üç öne çıkan beceri grubunu taşır. BLS beceri skorlarında O*NET temel alınır; iki kaynağın sonuçlarını bağımsız örneklem gibi birleştirmiyoruz. Bunlar ABD verileridir.
- **Öğrenme çerçevesi:** `academic.json`, [ACM/IEEE-CS/AAAI CS2023](https://csed.acm.org/knowledge-areas/) 17 bilgi alanından hareketle Skadi tarafından hazırlanmış Türkçe konu eşlemeleri ve özgün uygulama görevleridir. `data/postings.js` sözlüğündeki bütün beceriler kapsanır. Ek konular öğrenciye araştırma ve çalışma desteği verir; ilan puanına girmeleri için sözlükte çıkarım kuralı, gerçek veri ve doğruluk denetimi gerekir. [ESCO](https://esco.ec.europa.eu/en/classification) ve [SFIA 9](https://sfia-online.org/en/sfia-9/about-sfia) başka sınıflandırma kaynakları olarak bağlantılanmıştır. Resmî sertifika veya üniversite müfredatı onayı iddia edilmez.

## Genişletilmiş Skadi ilan pilotu

`extended/` dosyaları aynı günün saat 15:31:22 UTC'de üretildiği kaydedilen ayrı kapsam denemesidir. 534 pano, 524 teknik ilanı olan şirket, 11.942 arşiv satırı, 3.133 eşleştirme satırı, 111 beceri. Türkiye odaklı 149 arşiv ilanı; giriş grubunda 36 ilan ve bir işverenin payı %83,3. Ana GitHub günlük verisi farklı pano/sözlük/sınıflandırma kuralları kullanır; iki kesitin değişimi piyasa eğilimi değildir. Tam `kanit.csv` 7.992 gözlem içerir. Kaynak manifestindeki SHA-256 özetleri orijinal akıştan korunmuştur. `collector/extended.py` arşiv, eşleştirme, pano durumları ve kanıt tablosunu doğrulayarak tarayıcı verisini üretir. Girdi dosyaları, kapsam kartı ve özgün kaynak manifesti aynı dizinde yer alır.

## Temsil sorunu ve veri erişimi

Skadi'nin günlük ilanları doğrudan şirketlerin açık ATS panolarından gelir; ulusal işgücü evreninin tamamını kapsamaz. Örnekleme çerçevesi, kapsanmayan şirketler, platformlar, bölge ve kıdem dağılımı nedeniyle seçim yanlılığı vardır. Bir araştırmanın 700 milyon ilan incelemiş olması Skadi'nin bu ilanlara sahip olduğunu veya bunlardan bireysel beceri skoru hesaplayabileceğini göstermez.

- IMF ve Burning Glass Institute sonuçları, geniş çaplı veri setlerinden üretilmiş yayımlanmış bulgulardır. Ham satırları sağlayıcı erişimi olmadan çekmeye çalışmıyoruz.
- WEF işveren anketi beklentileri ölçer. O*NET mesleki önem/düzey, BLS istihdam projeksiyonu, TÜİK/OECD resmî anketleri ve Skadi ilan frekansı farklı ölçümlerdir.
- [Cedefop/Eurostat Skills-OVATE](https://cros.ec.europa.eu/topic/skills-ovate) çok sayıda portalı kapsayan daha geniş Avrupa ilan referansıdır; ham veri için WIH ile iletişim gerekir.
- `gains` ve yakınlık, yalnızca programın günlük eşleştirme setinde hesaplanır. Akademik çalışma önerisi ve BLS/O*NET sonuçları ayrı gösterilir. İşe alınma olasılığı, klinik kaygı ölçümü veya maaş garantisi elde edilmez.

## Yeniden üretme

```sh
python collector/onet.py --local
python collector/extended.py
python collector/research.py
python -m unittest discover -s tests -v
```

`python collector/onet.py` sürümlü kaynağı yeniden indirir. Ardından research.py çalıştırılır. Dış kanıt dosyalarında `research-manifest.json` SHA-256 doğrulama özeti bulunur. Bu çalışma, güncel günlük ilan toplama işinden ayrıdır; kurulu günlük GitHub Actions süreci mevcut görevini sürdürür.
