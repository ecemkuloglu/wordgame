# TestFlight'a Yükleme Rehberi

Oyunu TestFlight üzerinden test edenlerin iPhone'una göndermek için adımlar. Kod tarafı hazır (`app.json`, `eas.json`, ikon, açılış ekranı). Aşağıdaki adımları **senin** yapman gerekiyor, çünkü Apple hesabı, ödeme ve giriş bilgileri gerekiyor.

## 0. Gerekenler

- **Apple Developer Program üyeliği** (yıllık ücretli): https://developer.apple.com/programs/ — onaylanması 1–2 gün sürebilir.
- **Expo hesabı** (ücretsiz): https://expo.dev/signup
- Mac'te Xcode **gerekmez**; build Expo'nun sunucularında yapılır.

## 1. Bundle ID'yi kesinleştir

`app.json` içinde `ios.bundleIdentifier` ve `android.package` şu an **`app.kelime.oyun`**. Bu, uygulamanın kalıcı kimliğidir; **ilk build'den sonra değiştirilemez**. İstersen kendi alan adınla değiştir (örn. `com.ecemkuloglu.kelime`). Değiştirmeyeceksen olduğu gibi bırak.

## 2. Gizlilik sayfasını yayınla

App Store, gizlilik politikası için herkese açık bir adres ister. En kolayı GitHub Pages:

1. `docs/privacy.html` içindeki `[İLETİŞİM E-POSTASI]` ve `[CONTACT EMAIL]` yerlerine bir e-posta yaz (oyun için ayrı bir adres açabilirsin).
2. Projeyi GitHub'a yükle.
3. GitHub → repo → **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, Folder: `/docs` → Save.
4. Birkaç dakika sonra adres: `https://<kullanıcı-adın>.github.io/<repo-adı>/privacy.html`

## 3. Expo'ya bağlan

Proje klasöründe:

```bash
npx eas-cli@latest login
```

```bash
npx eas-cli@latest init
```

`init`, projeyi Expo hesabına bağlar ve `app.json` dosyasına bir `projectId` ekler. Bu değişikliği commit et.

## 4. Build al ve TestFlight'a gönder

```bash
npx eas-cli@latest build --platform ios --profile production --auto-submit
```

İlk seferde EAS şunları soracak:
- **Apple ID ile giriş** (şifreyi ve doğrulama kodunu sen gireceksin).
- **Sertifika ve provisioning profile** oluşturmak: "Yes" de, EAS hepsini kendisi yönetir.
- App Store Connect'te uygulama kaydı yoksa oluşturur.

Build yaklaşık 15–30 dakika sürer. Sonra otomatik olarak App Store Connect'e yüklenir; Apple'ın işlemesi 10–15 dakika daha sürer.

> "Şifreleme kullanıyor musun?" sorusu sorulmaz: `app.json` içinde `usesNonExemptEncryption: false` ayarlı.

## 5. Test edenleri ekle

App Store Connect → **Uygulamalar → Kelime → TestFlight**:

- **Dahili test (en hızlı):** *Internal Testing* → grup oluştur → kişileri ekle. Bu kişiler App Store Connect ekibinde olmalı (Users and Access'ten davet et). İnceleme beklemeden hemen test edebilirler.
- **Harici test (arkadaşlar, oyuncu testi):** *External Testing* → grup oluştur → e-posta ile ekle **veya** *Public Link* aç. İlk build için Apple'ın kısa bir beta incelemesi gerekir (genelde 1 gün). Burada "Test Information" alanına kısa bir açıklama yaz, örneğin:
  > Türkçe kelime bulmaca oyunu. Harflerin üzerinden parmağını sürükleyerek kelime yap. Lütfen zor/kolay bulduğun bölümleri ve kabul edilmeyen kelimeleri bildir.

Test edenler iPhone'larına **TestFlight** uygulamasını kurup davetini kabul eder. Oyuncu testi için [TEST_REHBERI.md](TEST_REHBERI.md) dosyasını kullan.

## 6. Yeni sürüm göndermek

Kod değiştikten sonra aynı komutu tekrar çalıştır. Build numarası otomatik artar (`eas.json` → `autoIncrement`).

```bash
npx eas-cli@latest build --platform ios --profile production --auto-submit
```

## 7. App Store'a çıkış (TestFlight'tan sonra)

App Store Connect'te uygulama sayfasını [MAGAZA.md](MAGAZA.md) dosyasındaki metinlerle doldur, `store/screenshots/` içindeki görüntüleri yükle, bir build seç ve **Submit for Review** de.

## Android (isteğe bağlı)

```bash
npx eas-cli@latest build --platform android --profile preview
```

Bu, telefona doğrudan kurulabilen bir `.apk` dosyası üretir; Android'li test edenlere bağlantıyı gönderebilirsin. Google Play için ayrıca bir Play Console hesabı gerekir.
