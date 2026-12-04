# Oyuncu Testi Rehberi

Faz 6'nın ikinci yarısı: 3–5 Türkçe konuşan kişiye oyunu oynatıp zorluk eğrisinin gerçekten işe yarayıp yaramadığını görmek. Bölümlerin hamle ve yıldız ayarları botlarla yapıldı; bu test, botların insanlara ne kadar benzediğini ölçer.

## Testi kurmak

**En kolay yol (aynı Wi-Fi):**
1. Bilgisayarda: `npx expo start`
2. Test eden kişi telefonuna **Expo Go** uygulamasını kurar ve ekrandaki QR kodu okutur.

**Uzaktan test için:** EAS ile bir test sürümü (`eas build --profile preview`) gerekir. Bu Faz 7'nin işi.

## Oturum (yaklaşık 30 dakika)

1. **Hiçbir şey anlatma.** Oyunu açıp versinler. İlk 2 dakikada ne yaptıklarını izle: sürüklemeyi kendileri buluyorlar mı?
2. Bölüm 1'den başlasınlar ve **sesli düşünsünler** ("şunu arıyorum, bu neden olmadı...").
3. Sen sadece not al, yardım etme. Takıldıkları yerde 1 dakika bekle.
4. 20–25 dakika sonra durdur ve aşağıdaki soruları sor.

## Not alınacaklar (her bölüm için)

| Bölüm | Kazandı mı? | Kaç deneme? | Kalan hamle | Yıldız | Yardımcı kullandı mı? | Yorum |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |

Ayrıca şunları yaz:
- **Kabul edilmeyen ama doğru olan kelimeler.** Bunlar `scripts/data/extra-words.txt` dosyasına eklenecek.
- **Kabul edilen ama kelime olmayanlar.** Bunlar `scripts/data/not-words.txt` dosyasına eklenecek.
- Anlaşılmayan hedefler, ikonlar veya düğmeler.

## Oturum sonu soruları

1. En çok neyi sevdin? En çok ne sinir etti?
2. Hiç "bu haksızlık" dediğin bir an oldu mu?
3. Hangi bölüm çok kolay, hangisi çok zordu?
4. Buz ve taşın ne işe yaradığını hemen anladın mı?
5. Jetonları ve yardımcıları fark ettin mi? Kullandın mı?
6. Yarın tekrar açar mıydın?

## Sonuçlara göre ayar

- **Bölümler çok kolay:** `src/levels/design.ts` içinde `slackFor` değerlerini düşür (örn. 1.8 → 1.6), sonra bölümleri yeniden üret:
  `GENERATE=1 npx jest src/levels/__tests__/generate.test.ts`
- **Bölümler çok zor:** Aynı değeri yükselt.
- **Tek bir bölüm sorunlu:** 1–30 arasındaysa `src/levels/levels.ts` içinde elle düzelt. 31–100 arasındaysa `generated.json` içinde hamle sayısını değiştir; ama yeniden üretince bu değişiklik silinir.
- **Bir hedef türü sevilmedi:** `designLevel` içindeki sırayı değiştir.

Her değişiklikten sonra `npm test` çalıştır. Testler, her bölümün kazanılabilir olduğunu kontrol eder.
