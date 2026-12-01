/** Saved player progress: pure data and pure update rules (the store just persists this). */

export interface LevelRecord {
  stars: 1 | 2 | 3;
  bestScore: number;
}

export interface Settings {
  haptics: boolean;
}

export interface ProgressState {
  levels: Record<number, LevelRecord>;
  coins: number;
  settings: Settings;
}

export const STARTING_COINS = 100;

export const initialProgress = (): ProgressState => ({
  levels: {},
  coins: STARTING_COINS,
  settings: { haptics: true },
});

/** What each helper costs, in coins. */
export const HELPER_COST = { shuffle: 30, hint: 50, extraMoves: 80 } as const;
export type Helper = keyof typeof HELPER_COST;

/** How many moves the "+5 hamle" helper adds. */
export const EXTRA_MOVES = 5;

/** Coins for a win: a small amount every time, plus 10 for each star earned for the first time. */
export const COINS_PER_WIN = 5;
export const COINS_PER_NEW_STAR = 10;

export function coinsForWin(prev: LevelRecord | undefined, stars: number): number {
  return COINS_PER_WIN + COINS_PER_NEW_STAR * Math.max(0, stars - (prev?.stars ?? 0));
}

/** Record a win: keep the best stars and score, add coins. */
export function recordWin(s: ProgressState, levelId: number, stars: 1 | 2 | 3, score: number): { state: ProgressState; coinsEarned: number } {
  const prev = s.levels[levelId];
  const coinsEarned = coinsForWin(prev, stars);
  const record: LevelRecord = {
    stars: Math.max(stars, prev?.stars ?? 0) as 1 | 2 | 3,
    bestScore: Math.max(score, prev?.bestScore ?? 0),
  };
  return { state: { ...s, levels: { ...s.levels, [levelId]: record }, coins: s.coins + coinsEarned }, coinsEarned };
}

/** Pay for a helper. Returns null if there aren't enough coins. */
export function spendCoins(s: ProgressState, helper: Helper): ProgressState | null {
  const cost = HELPER_COST[helper];
  return s.coins >= cost ? { ...s, coins: s.coins - cost } : null;
}

/** The highest level the player may open: one past the highest level won (levels unlock in order). */
export function highestUnlocked(s: ProgressState, totalLevels: number): number {
  let n = 1;
  while (n < totalLevels && s.levels[n]) n++;
  return n;
}

export function isUnlocked(s: ProgressState, levelId: number, totalLevels: number): boolean {
  return levelId >= 1 && levelId <= highestUnlocked(s, totalLevels);
}

export function totalStars(s: ProgressState): number {
  return Object.values(s.levels).reduce((n, r) => n + r.stars, 0);
}
