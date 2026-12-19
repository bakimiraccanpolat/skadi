# Beceri tanıma doğruluk kontrolü

Tarih: 19 Aralık 2026. Veri: o günkü `data/postings.csv`.

## Nasıl yapıldı

- 30 ilan rastgele seçildi (10 Türkiye, 20 dünya, tohum 7).
- Her ilanda bulunan her beceri için, eşleşen kelimenin ilan metninde geçtiği cümle çıkarıldı.
- Her eşleşmeye "ilan bu beceriyi gerçekten istiyor mu?" diye bakıldı. Her ilanın alanı da başlığa göre kontrol edildi.
- **Kontrolü bir yapay zekâ asistanı (Claude) yaptı, insan değil.** Sonuçları jüriye öyle anlatın. Bir ekip üyesinin aynı örneğe bakması iyi olur.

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

Elle kontrol için 40 ilanlık örnek: `data/dogrulama.csv`.
