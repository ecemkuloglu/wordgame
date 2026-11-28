# Turkish Sliding-Letter Word Game — Research & Development Plan

## Context
`/Users/ecem/Desktop/projelerim/wordgame` is empty. You want a new, original word game that works as a **portfolio piece** and could also become a **real product**. Decisions so far: **casual level-based**, **Turkish**, **mobile app**, **sliding letter grid** mechanic, **Expo / React Native (TypeScript)**.

## Landscape research (Nov 2026), summary
- **Daily puzzles** (Wordle, Connections, Strands): crowded and easy to clone.
- **Casual level games** (Wordscapes, Word Champions): huge installs. Turkish ones (Kelime Görevi, Kelime Avcısı, Kelime Türet) are mostly letter-wheel clones.
- **Multiplayer board games**: *Kelimelik* dominates Turkey (25M members). Users complain about a dictionary missing common words and about crashes.
- **Roguelike word games** (Word Play, Tomb of the Bloodletter, Cursed Words) are the indie trend: tiles with upgrades and combos.
- **Gap:** there's no polished Turkish **grid + level goals** game (the kind of goals match-3 games use). We should borrow two lessons from what we saw: a dictionary that accepts common words, and rock-solid stability.

## Game design (v1)
- **Board:** 7×8 grid of Turkish letters. Drag a path through **adjacent tiles (8 directions)** to spell a word of 3+ letters. Valid words clear, tiles above fall down, and new letters drop in.
- **Turkish-correct text:** all case conversion uses `toLocaleUpperCase('tr-TR')` (so i→İ and ı→I). The full 29-letter alphabet is supported. New letters are drawn using Turkish letter-frequency weights, with rare letters (ğ, j) capped.
- **Scoring:** points per letter × a length multiplier. A **5-letter** word creates a *bomb tile* that clears the 3×3 around it. A **7+ letter** word creates a *row-clear tile*.
- **Level goals** (each level has 1–2, plus a move limit): reach a score, break ice tiles, bring a "stone" down to the bottom, or make N words of length 5 or more.
- **No dead boards:** after each refill, a trie search checks that at least one valid word exists. If none does, the board auto-shuffles.
- **Progression:** a map with 100 levels at launch, 1–3 stars per level, and helpers (Shuffle, Show a word, +5 moves) paid for with coins earned in play.
- **Later (product phase):** a daily challenge level, rewarded ads for extra moves, and an in-app purchase to remove ads.

## Dictionary
- Source: the **Zemberek** Turkish lexicon (Apache-2.0), cross-checked against an open frequency list so obscure words are flagged and common inflected forms are accepted. Plus a profanity blocklist. Before shipping, **verify the license** of every list we use.
- `scripts/build-dictionary.ts` → a compact `assets/dict/tr.json` (a list of valid words) that's loaded into a **trie** at startup.

## Architecture (Expo, TypeScript)
```
app/                      expo-router screens: index (home), map, game/[level], settings
src/engine/               PURE TS, no React (unit-tested)
  alphabet.ts             tr-TR letters, frequency weights, locale helpers
  trie.ts                 dictionary trie: isWord, hasPrefix
  grid.ts                 grid model, adjacency, apply clear + gravity + refill (seeded RNG)
  path.ts                 drag path validation (adjacent, no reuse)
  scoring.ts              word score, special tile creation
  goals.ts                goal tracking & win/lose evaluation
  solver.ts               "any word exists?" DFS; used for anti-dead-board + level gen
  level.ts                level JSON schema + loader
src/ui/                   Board (react-native-gesture-handler + reanimated), Tile, PathLine, HUD
src/state/                zustand stores (game session, progress); persisted with MMKV
assets/levels/*.json      level definitions (seed, size, blockers, goals, moves)
scripts/                  build-dictionary.ts, generate-levels.ts (uses solver to check every level can be won)
```
Libraries: expo, expo-router, react-native-reanimated, react-native-gesture-handler, zustand, react-native-mmkv, expo-haptics, expo-audio, jest + @testing-library/react-native.

## Phases
0. **Setup:** `git init`, an Expo TypeScript app, ESLint/Prettier, Jest. Write the design doc to `docs/superpowers/specs/2026-11-28-turkish-word-grid-design.md`.
1. **Engine (test-first):** alphabet, trie, grid with gravity and refill, path, scoring, solver. Fully unit-tested with a fixed random seed, no UI.
2. **Dictionary pipeline:** the build script, the generated `tr.json`, and spot tests on common Turkish words (with special characters, plural and suffixed forms).
3. **Playable board:** the drag gesture, a path line, clear and fall animations, haptics, sound. One endless test level.
4. **Goals and levels:** the goals system, move limit, win/lose screens, special tiles, ice/stone blockers. Levels 1–30 via the generator and hand-tuning.
5. **Meta:** map screen, stars, coins, helpers, saved progress, settings, Turkish interface text.
6. **Content and playtest:** 100 levels, a smooth difficulty curve, a session with 3–5 Turkish-speaking testers.
7. **Release:** EAS Build, TestFlight and a Play internal test, privacy policy, store screenshots. Add analytics (level funnels), then ads and in-app purchases.

## Verification
- `npx jest`: engine tests (gravity/refill math, adjacency, Turkish case conversion, the dead-board check, win conditions).
- The `generate-levels` script confirms every level can be won within its move limit.
- Run in the iOS Simulator (`npx expo run:ios`) and drive the board: drag a word, watch it clear and refill, win and lose a level, and check progress survives restarting the app.
- Manual checks: performance on a mid-range Android phone, and that İ/ı appear correctly on every screen.

## Left to the builder
Exact score values, the tile art style and color palette, how difficulty grows from level to level, the sound set.
