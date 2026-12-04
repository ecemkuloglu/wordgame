# App Store Bilgileri

App Store Connect'te doldurulacak alanlar. Köşeli parantez içindekileri (`[...]`) kendin doldur.

## Uygulama bilgileri

| Alan | Değer | Sınır |
|---|---|---|
| **Ad** | Kelime: Türkçe Harf Bulmacası | 30 karakter (29) |
| **Alt başlık** | Kelime bul, bölümleri geç | 30 karakter (25) |
| **Birincil kategori** | Oyunlar → Kelime | |
| **İkincil kategori** | Oyunlar → Bulmaca | |
| **Bundle ID** | `app.kelime.oyun` | İlk build'den sonra değişmez |
| **Telif hakkı** | 2026 [Adın Soyadın] | |
| **Yaş sınırı** | 4+ (soru formundaki her şeye "Yok") | |
| **Fiyat** | Ücretsiz | |
| **Gizlilik politikası URL'si** | `https://[github-kullanıcı-adın].github.io/[repo-adı]/privacy.html` | Bkz. YAYIN.md |
| **Destek URL'si** | GitHub repo adresin | |

> **Ad hakkında:** App Store'da her ad yalnızca bir uygulamaya verilir. Sadece "Kelime" büyük ihtimalle alınmıştır; bu yüzden uzun bir ad önerildi. Telefonda ikonun altında yine "Kelime" yazar (`app.json` → `name`).

## Uygulama gizliliği (App Privacy)

App Store Connect → Uygulama Gizliliği → **"Veri Toplamıyoruz" (Data Not Collected)** seç.

Doğru, çünkü:
- Oyunda hesap, reklam, analiz ve ağ isteği yok (`src/` içinde hiçbir `fetch` veya `http` adresi yok).
- İlerleme yalnızca telefonda saklanıyor (AsyncStorage). Apple'ın tanımına göre cihazdan çıkmayan veri "toplanmış" sayılmaz.

> İleride reklam veya analiz eklenirse bu cevap ve [privacy.html](privacy.html) değişmeli.

## Anahtar kelimeler

100 karakter, virgülle ayrılmış, boşluksuz:

```
kelime,oyunu,bulmaca,harf,türkçe,sözcük,zeka,bilmece,beyin,kelime türet,kelime avı,harf oyunu
```

(Adda ve alt başlıkta geçen kelimeleri tekrar yazmak gerekmez; Apple onları zaten arar.)

## Tanıtım metni (170 karakter, istediğin zaman değişir)

```
100 bölüm, buz ve taş engelleri, bomba taşları! Harfleri birleştir, Türkçe kelimeler bul, üç yıldızı topla.
```

## Açıklama

```
Harfleri parmağınla birleştir, Türkçe kelimeler bul, tahtayı temizle!

Kelime, sevdiğin eşleştirme oyunlarının heyecanını kelime bulmacasıyla birleştirir. Yan yana duran harflerin üzerinden parmağını gezdir, kelimeyi bulduğunda harfler patlar, üsttekiler düşer ve yeni harfler gelir.

HER BÖLÜM YENİ BİR GÖREV
• Puan topla, buzları kır, taşları aşağı indir, uzun kelimeler yap
• Sınırlı hamleyle hedeflere ulaş, kalan her hamle bonus puan getirsin
• 1, 2 ya da 3 yıldız kazan

UZUN KELİME = BÜYÜK ÖDÜL
• 5–6 harfli kelimeler bomba taşı bırakır, etrafını temizler
• 7 ve daha uzun kelimeler bütün satırı temizler
• Patlamalar zincirleme gider!

GERÇEK TÜRKÇE
• 65.000'den fazla kelime: kökler ve günlük dilde kullanılan ekli halleri
• Ç, Ğ, I, İ, Ö, Ş, Ü harflerinin hepsi
• Harf puanları Türkçeye göre ayarlı: nadir harfler daha değerli

TAKILDIĞINDA
• Karıştır, İpucu ve +5 Hamle yardımcıları
• Oyun oynayarak jeton kazan; satın alma yok

• 100 bölüm, 10 farklı bölge
• İnternet gerekmez, her yerde oyna
• Reklam yok, veri toplanmaz
```

## Bu sürümdeki yenilikler (ilk sürüm)

```
Kelime'nin ilk sürümü! 100 bölüm seni bekliyor.
```

## Ekran görüntüleri

`store/screenshots/` klasöründe, 1320×2868 piksel (iPhone 6.9" ekran). App Store bu boyutu küçük iPhone'lar için de kullanır.

| Dosya | Başlık |
|---|---|
| `1-oyun.png` | Harfleri birleştir |
| `2-buz.png` | Buzları kır |
| `3-tas.png` | Taşları indir |
| `4-kazan.png` | Üç yıldızı topla |
| `5-harita.png` | 100 bölüm |

Yeniden üretmek için: [scripts/store/README.md](../scripts/store/README.md)
