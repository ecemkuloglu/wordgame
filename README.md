# Kelime

A level-based Turkish word game for iOS and Android. Drag a path through neighbouring letters on a grid to make a word. The tiles clear, the tiles above fall down, and new letters drop in. Each level has goals and a move limit.

Plan: [docs/PLAN.md](docs/PLAN.md)

## Commands

```bash
npm install
npm test           # engine unit tests
npm run typecheck
npx expo lint
npx expo start     # run the app
```

## Layout

- `src/engine/`: the game rules in plain TypeScript with no React code (alphabet, trie, grid, path, scoring, solver, turn). Everything here is unit-tested.
- `src/app/`: Expo Router screens.
