# Store images

`render.swift` draws the app icon, splash image and framed App Store screenshots with macOS's own AppKit, so no image tools need installing.

## Icons

```bash
swift scripts/store/render.swift icons assets/images
```

Writes `icon.png` (1024², no alpha channel, as Apple requires), `splash-icon.png`, the three Android adaptive-icon layers and `favicon.png`. The colors come from `src/ui/theme.ts`.

## Screenshots

1. Open the app in the iPhone simulator with a clean status bar:
   ```bash
   xcrun simctl status_bar booted override --time "9:41" --batteryState discharging --batteryLevel 100 --cellularBars 4 --wifiBars 3
   ```
2. Take raw screenshots: `xcrun simctl io booted screenshot raw.png`
3. Frame each one with a caption (1320×2868, the App Store 6.9" size):
   ```bash
   swift scripts/store/render.swift frame raw.png store/screenshots/1-oyun.png "Harfleri birleştir" "Türkçe kelimeler bul, tahtayı temizle"
   ```

Captions used for the current set are listed in `docs/MAGAZA.md`.

If `swift` crashes when run as a script, compile it first: `swiftc scripts/store/render.swift -o /tmp/render && /tmp/render icons assets/images`.
