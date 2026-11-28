import { type Grid, type Pos, type Special, TileFactory, applyGravity, clearCells, refill, shuffleGrid, cloneGrid } from './grid';
import { isValidPath, wordFromPath } from './path';
import { MIN_WORD_LENGTH, cellsToClear, scoreWord, specialForLength } from './scoring';
import { findAnyWord } from './solver';
import type { Trie } from './trie';

export type TurnResult =
  | { ok: false; reason: 'invalid-path' | 'too-short' | 'not-a-word'; word: string }
  | {
      ok: true;
      word: string;
      score: number;
      cleared: Pos[];
      special?: Special;
      /** True if the board had no words left and was shuffled. */
      shuffled: boolean;
      grid: Grid;
    };

const MAX_SHUFFLES = 20;
const MAX_REROLLS = 200;

/**
 * Make sure at least one word exists: first shuffle the existing tiles,
 * then as a last resort re-roll the letters. Special tiles the player
 * earned are never thrown away.
 */
export function ensurePlayable(g: Grid, trie: Trie, factory: TileFactory): { grid: Grid; shuffled: boolean } {
  if (findAnyWord(g, trie)) return { grid: g, shuffled: false };
  let cur = g;
  for (let i = 0; i < MAX_SHUFFLES; i++) {
    cur = shuffleGrid(cur, factory.random);
    if (findAnyWord(cur, trie)) return { grid: cur, shuffled: true };
  }
  for (let i = 0; i < MAX_REROLLS; i++) {
    const plain = cur.cells.flatMap((row, r) =>
      row.flatMap((t, c) => (t && !t.special ? [{ r, c }] : [])),
    );
    cur = refill(clearCells(cur, plain), factory);
    if (findAnyWord(cur, trie)) return { grid: cur, shuffled: true };
  }
  // Only reachable with a tiny or broken dictionary; give the board back rather than hang.
  return { grid: cur, shuffled: true };
}

/**
 * Play one word: validate, score, clear (with special-tile blasts),
 * leave a new special tile for long words, apply gravity, refill.
 */
export function playWord(g: Grid, path: Pos[], trie: Trie, factory: TileFactory): TurnResult {
  const word = wordFromPath(g, path);
  if (!isValidPath(g, path)) return { ok: false, reason: 'invalid-path', word };
  if ([...word].length < MIN_WORD_LENGTH) return { ok: false, reason: 'too-short', word };
  if (!trie.isWord(word)) return { ok: false, reason: 'not-a-word', word };

  const cleared = cellsToClear(g, path);
  let next = clearCells(g, cleared);

  const special = specialForLength(path.length);
  if (special) {
    const end = path[path.length - 1];
    next = cloneGrid(next);
    next.cells[end.r][end.c] = { ...factory.make(), special };
  }

  next = refill(applyGravity(next), factory);
  const playable = ensurePlayable(next, trie, factory);
  return { ok: true, word, score: scoreWord(word), cleared, special, shuffled: playable.shuffled, grid: playable.grid };
}
