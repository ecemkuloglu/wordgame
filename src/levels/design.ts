import { type Goal, type LevelDef, type Trie, createRng, shuffleInPlace } from '@/engine';
import { runBot } from './bot';

/*
 * Levels 31–100 are designed by rules here, then tuned by the bots and saved
 * to src/levels/generated.json (run: GENERATE=1 npx jest src/levels/__tests__/generate.test.ts).
 *
 * Levels come in blocks of ten. Inside a block the goals follow a fixed rhythm:
 * an easy "breather" first, single goals, then pairs, and a three-goal "boss"
 * level last. From block to block the goals get bigger and the spare moves get fewer.
 */

export const FIRST_GENERATED = 31;
export const LAST_LEVEL = 100;
export const MAX_MOVES = 35;

const ROWS = 8;
const COLS = 7;

/** Ice shapes for an 8×7 board ('#' = ice). */
const ICE: string[][] = [
  ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '#######'],
  ['.......', '.......', '.......', '...#...', '..#.#..', '.#...#.', '#.....#', '.......'],
  ['.......', '.......', '.......', '.......', '.......', '#.....#', '##...##', '###.###'],
  ['.......', '.......', '..#.#..', '.#.#.#.', '..#.#..', '.......', '.......', '.......'],
  ['.......', '.......', '.......', '.#...#.', '.#...#.', '.#...#.', '.#...#.', '.#...#.'],
  ['.......', '.......', '.......', '.......', '#.#.#.#', '.#.#.#.', '#.#.#.#', '.......'],
  ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#', '.......'],
  ['.......', '.......', '.......', '...#...', '...#...', '#######', '...#...', '...#...'],
  ['.......', '.#####.', '.......', '.......', '.......', '.......', '.#####.', '.......'],
  ['.......', '.......', '.......', '.......', '..###..', '.#####.', '#######', '.......'],
];

const round50 = (n: number) => Math.round(n / 50) * 50;

/** The goals and board for a level, before moves and stars are set. */
export function designLevel(id: number, attempt = 0): Omit<LevelDef, 'moves' | 'stars'> {
  const block = Math.floor((id - 1) / 10); // 3..9
  const pos = (id - 1) % 10; // 0..9 inside the block
  const grow = block - 3; // 0..6
  const rng = createRng(id * 7919 + attempt);

  const soloScore = round50(1300 + (id - FIRST_GENERATED) * 12);
  const sideScore = round50(soloScore * 0.6);
  const long5: Goal = { kind: 'longWords', minLength: 5, count: 2 + Math.floor(grow / 2) };
  const long6: Goal = { kind: 'longWords', minLength: 6, count: grow >= 3 ? 2 : 1 };
  const stoneCount = Math.min(5, 2 + Math.floor(grow / 2)) + (pos === 9 ? 1 : 0);
  const ice = ICE[(block * 3 + pos + attempt) % ICE.length];

  let goals: Goal[];
  let useIce = false;
  let stones = 0;
  switch (pos) {
    case 0: goals = [{ kind: 'score', target: soloScore }]; break;
    case 1: goals = [long5]; break;
    case 2: goals = [{ kind: 'ice' }]; useIce = true; break;
    case 3: goals = [{ kind: 'stones' }]; stones = stoneCount; break;
    case 4: goals = [{ kind: 'ice' }, { kind: 'score', target: sideScore }]; useIce = true; break;
    case 5: goals = [{ kind: 'stones' }, long5]; stones = stoneCount; break;
    case 6: goals = [{ kind: 'ice' }, { kind: 'stones' }]; useIce = true; stones = stoneCount - 1; break;
    case 7: goals = [long6, { kind: 'score', target: sideScore }]; break;
    case 8: goals = [{ kind: 'ice' }, long5]; useIce = true; break;
    default: goals = [{ kind: 'ice' }, { kind: 'stones' }, { kind: 'score', target: sideScore }]; useIce = true; stones = stoneCount;
  }

  let layout: string[] | undefined;
  if (useIce || stones > 0) {
    const cells = (useIce ? ice : Array.from({ length: ROWS }, () => '.'.repeat(COLS))).map((row) => [...row]);
    // Stones start in rows 1–3, in different columns.
    const cols = shuffleInPlace(rng, Array.from({ length: COLS }, (_, c) => c)).slice(0, stones);
    for (const c of cols) {
      const r = 1 + Math.floor(rng() * 3);
      cells[r][c] = cells[r][c] === '#' ? '@' : 'o';
    }
    layout = cells.map((row) => row.join(''));
  }

  return { id, seed: 100 + id + attempt * 1000, goals, ...(layout ? { layout } : {}) };
}

/**
 * How many spare moves a level gives, as a multiple of what the goal-focused bot needs.
 * Falls slowly from block to block; the first two levels of a block are easier
 * and the last one is harder.
 */
export function slackFor(id: number): number {
  const block = Math.floor((id - 1) / 10);
  const pos = (id - 1) % 10;
  const base = 1.8 - (block - 3) * 0.05;
  return base + (pos <= 1 ? 0.2 : 0) - (pos === 9 ? 0.15 : 0);
}

/** Set moves and star thresholds for a level from bot runs. Null if the casual bot can't win. */
export function calibrate(
  def: Omit<LevelDef, 'moves' | 'stars'>,
  trie: Trie,
  slack: number,
  maxMoves = MAX_MOVES,
): LevelDef | null {
  const need = runBot({ ...def, moves: 60, stars: [0, 0] }, trie, 'casual');
  if (!need.won) return null;
  const moves = Math.max(8, Math.ceil(need.movesUsed * slack) + 2);
  if (moves > maxMoves) return null;
  const casual = runBot({ ...def, moves, stars: [0, 0] }, trie, 'casual');
  const strong = runBot({ ...def, moves, stars: [0, 0] }, trie, 'strong');
  if (!casual.won) return null;
  const two = round50(casual.finalScore);
  const three = Math.max(two + 150, round50((casual.finalScore + strong.finalScore) / 2));
  return { ...def, moves, stars: [two, three] };
}

/** Design and tune one generated level, trying other boards if the first can't be won. */
export function generateLevel(id: number, trie: Trie): LevelDef {
  for (let attempt = 0; attempt < 20; attempt++) {
    const level = calibrate(designLevel(id, attempt), trie, slackFor(id));
    if (level) return level;
  }
  throw new Error(`level ${id}: no winnable design found`);
}
