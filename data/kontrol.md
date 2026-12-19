# Beceri tanıma doğruluk kontrolü

Tarih: 19 Aralık 2026. Veri: o günkü `data/postings.csv`.

> **Kapsam notu:** Bu ölçüm, alan sınıflandırmasının **6 alanlı ilk sürümünde** ve kurallar düzeltilmeden önce yapıldı. Bugünkü 11 alanlı sınıflandırmayı ve sonradan eklenen kuralları (donanım/üretim başlıklarının elenmesi, cümle düzeyinde tanıtım metni temizliği) kapsamaz. Güncel sınıflandırmanın ölçümü aşağıdaki "40 ilanlık tabakalı doğrulama" bölümündedir.

## Nasıl yapıldı

- 30 ilan rastgele seçildi (10 Türkiye, 20 dünya, tohum 7).
- Her ilanda bulunan her beceri için, eşleşen kelimenin ilan metninde geçtiği cümle çıkarıldı.
- Her eşleşmeye "ilan bu beceriyi gerçekten istiyor mu?" diye bakıldı. Her ilanın alanı da başlığa göre kontrol edildi.

## Sonuç (kurallar düzeltilmeden önce)

| Ölçüm | Sonuç |
|---|---|
| Bulunan beceriler | 168 |
| Gerçekten istenenler | 161 (%96) |
| Doğru alan | 30 ilanın 26'sı |

Yanlışların kaynakları:

- Şirket tanıtım paragrafı: Insider'ın her ilanında geçen makine öğrenmesi cümlesi (2 ilan). Cloudflare'in bir veri bilimi ilanında şirketin kendi yığını (React, TypeScript, dağıtık sistemler).
- "Red Team" ifadesi sızma testi sanıldı (2 ilan).
- Alan hataları: Cyber Defense ve Network Engineer "web" sayıldı. Technical Support Engineer ve Adoption Specialist teknik rol sayıldı.

## Yapılan düzeltmeler

- Güvenlik ve altyapı başlık kuralları genişletildi. Destek ve satış rolleri dışarıda bırakıldı.
- Sızma testi kuralı "red team" yerine "red teaming" arar.
- Bir şirketin ilanlarının %80'inden fazlasında geçen beceri, o şirkette tanıtım metni sayılıp yok sayılır (en az 8 ilanı olan şirketlerde).

Bu düzeltmelerden sonra 4 alan hatası ve "Red Team" hatası gitti. Insider ve Cloudflare'deki tanıtım metni hataları hâlâ duruyor, çünkü o cümleler şirketin ilanlarının azında geçiyor.

## Ölçülmeyenler

- **Kaçan beceriler.** İlanın istediği ama kuralların bulamadığı beceriler sayılmadı. Bulunan becerilerin doğruluğu %96 olsa da eksik bulunanların oranını bilmiyoruz.
- 30 ilan küçük bir örnek. Sonuç kabaca yön gösterir, kesin oran değildir.

## 40 ilanlık tabakalı doğrulama (19 Aralık 2026, güncel 11 alanlı sınıflandırma)

`data/dogrulama.csv`, bölge × alan tabakalarından seçilmiş 40 ilandır (11 alanın her biri temsil ediliyor). Her ilanın tam metni şirketin açık ilan API'sinden çekildi; sistemin bulduğu her becerinin metinde geçtiği cümle tek tek okundu.

- **Yanlış beceri:** Sistemin bulduğu ama ilanın gerçekte istemediği beceri (şirket tanıtımı, ekip adı, diploma alanı, ürün adı içinde geçen kelime).
- **Eksik beceri:** 70 becerilik sözlükte olup ilanın açıkça istediği ama sistemin kaçırdığı beceri.
- **Doğru alan:** Başlığa göre 11 alandan biri; yazılım işi değilse `elenmeli`.

Sonuç (`python collector/degerlendir.py`):

| Ölçüm | Sonuç |
|---|---|
| Alan doğruluğu | %95,0 (38/40) · %95 GA [83,5–98,6] · Cohen's κ = 0,945 |
| Beceri kesinliği (mikro) | %96,6 [93,4–98,3] · 226 doğru, 8 yanlış |
| Beceri duyarlılığı (mikro, sözlük içinde) | %97,4 [94,5–98,8] · 6 kaçan |
| F1 | %97,0 |

Hatalar:
- **Alan:** "Game Engine QA" oyun sayıldı (doğrusu test/QA); "Test Engineer – Electric Propulsion" bir donanım testi işi, elenmeliydi (yeni kurallar bunu eliyor).
- **Yanlış beceriler (8):**
  - "partial observability" → izleme araçları
  - "networking ekibi" ve "Statistics diploması" gibi ekip ve diploma adları
  - "GitHub Copilot" içindeki Git
  - "AI/LLM tools" → LLM
  - Ürün tanıtımındaki "distributed systems" ve "experimentation/ML" geçişleri
- **Kaçanlar (6):**
  - Portekizce "microsserviços" ve "OAuth2"
  - Şirket tanıtım kuralının sildiği JavaScript, SQL ve LLM (cümle düzeyine geçilerek düzeltildi)

**Sınırlar (önemli):**
- **Etiketleyen:** Etiketleri bir yapay zekâ (Claude) koydu; tek etiketleyicidir. κ, sistem ile bu etiketleyici arasındaki alan uyumudur, iki insan arasındaki uyum değildir. Ekipten bir kişinin aynı 40 satırı bağımsız etiketlemesi önerilir.
- **Kapsam:** Duyarlılık yalnızca 70 becerilik sözlük içinde ölçüldü. Sözlükte olmayan beceriler (ör. C, R, Lua) sayılmadı.
- **Örneklem:** Örnek, eşleştirme setinden (en az 3 beceri, kıdemli hariç) seçildi. Filtreye takılan ilanlardaki hatalar ölçülmedi.
- **Örneklem büyüklüğü:** n = 40 küçüktür; aralıklar geniştir.
