import {
  type Grid,
  type Pos,
  type Special,
  TileFactory,
  applyGravity,
  clearCells,
  cloneGrid,
  isLetterTile,
  isStone,
  refill,
  shuffleGrid,
} from './grid';
import { isValidPath, wordFromPath } from './path';
import { MIN_WORD_LENGTH, cellsToClear, scoreWord, specialForLength } from './scoring';
import { findAnyWord, findWordThrough } from './solver';
import type { Trie } from './trie';

export type TurnResult =
  | { ok: false; reason: 'invalid-path' | 'too-short' | 'not-a-word'; word: string }
  | {
      ok: true;
      word: string;
      score: number;
      cleared: Pos[];
      special?: Special;
      /** Ice layers broken by this word (path or blast). */
      iceBroken: number;
      /** Stones that reached the bottom row and were collected. */
      stonesCollected: number;
      /** True if the board had no words left and was shuffled. */
      shuffled: boolean;
      grid: Grid;
    };

const MAX_SHUFFLES = 20;
const MAX_REROLLS = 200;

/**
 * Make sure the board is playable:
 * 1. at least one word exists: first shuffle the existing tiles, then as a
 *    last resort re-roll the letters (earned special tiles are never thrown away);
 * 2. every stone can still be moved: some short word uses a cell below it.
 *    If not, the letters below that stone are re-rolled.
 */
export function ensurePlayable(g: Grid, trie: Trie, factory: TileFactory): { grid: Grid; shuffled: boolean } {
  const res = ensureAnyWord(g, trie, factory);
  return { grid: unstickStones(res.grid, trie, factory), shuffled: res.shuffled };
}

function ensureAnyWord(g: Grid, trie: Trie, factory: TileFactory): { grid: Grid; shuffled: boolean } {
  if (findAnyWord(g, trie)) return { grid: g, shuffled: false };
  let cur = g;
  for (let i = 0; i < MAX_SHUFFLES; i++) {
    cur = shuffleGrid(cur, factory.random);
    if (findAnyWord(cur, trie)) return { grid: cur, shuffled: true };
  }
  for (let i = 0; i < MAX_REROLLS; i++) {
    const plain = cur.cells.flatMap((row, r) =>
      row.flatMap((t, c) => (isLetterTile(t) && !t.special ? [{ r, c }] : [])),
    );
    cur = refill(clearCells(cur, plain), factory);
    if (findAnyWord(cur, trie)) return { grid: cur, shuffled: true };
  }
  // Only reachable with a tiny or broken dictionary; give the board back rather than hang.
  return { grid: cur, shuffled: true };
}

const MAX_UNSTICK = 30;

/** Re-roll the plain letters below any stone that no short word can reach. */
function unstickStones(g: Grid, trie: Trie, factory: TileFactory): Grid {
  let cur = g;
  for (let r = 0; r < cur.rows - 1; r++) {
    for (let c = 0; c < cur.cols; c++) {
      if (!isStone(cur.cells[r][c])) continue;
      const below = Array.from({ length: cur.rows - 1 - r }, (_, i) => ({ r: r + 1 + i, c }));
      for (let i = 0; i < MAX_UNSTICK && !findWordThrough(cur, trie, below); i++) {
        const plain = below.filter((p) => isLetterTile(cur.cells[p.r][p.c]) && !cur.cells[p.r][p.c]!.special);
        // Re-roll the column below the stone and its neighbours, so new letters can connect.
        const around = plain.flatMap((p) => [p, { r: p.r, c: p.c - 1 }, { r: p.r, c: p.c + 1 }]).filter(
          (p) => p.c >= 0 && p.c < cur.cols && isLetterTile(cur.cells[p.r][p.c]) && !cur.cells[p.r][p.c]!.special,
        );
        cur = refill(clearCells(cur, i < MAX_UNSTICK / 2 ? plain : around), factory);
      }
    }
  }
  return cur;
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

  let iceBroken = 0;
  if (next.ice) {
    for (const p of cleared) {
      if (next.ice[p.r][p.c]) {
        next.ice[p.r][p.c] = false;
        iceBroken++;
      }
    }
  }

  const special = specialForLength(path.length);
  if (special) {
    const end = path[path.length - 1];
    next = cloneGrid(next);
    next.cells[end.r][end.c] = { ...factory.make(), special };
  }

  next = applyGravity(next);
  const collected = collectStones(next);
  next = refill(collected.grid, factory);
  const playable = ensurePlayable(next, trie, factory);
  return {
    ok: true,
    word,
    score: scoreWord(word),
    cleared,
    special,
    iceBroken,
    stonesCollected: collected.count,
    shuffled: playable.shuffled,
    grid: playable.grid,
  };
}

/** Remove stones sitting on the bottom row, let the column fall, repeat. */
export function collectStones(g: Grid): { grid: Grid; count: number } {
  let cur = g;
  let count = 0;
  for (;;) {
    const bottom = cur.rows - 1;
    const hits = cur.cells[bottom].flatMap((t, c) => (isStone(t) ? [{ r: bottom, c }] : []));
    if (hits.length === 0) return { grid: cur, count };
    count += hits.length;
    cur = applyGravity(clearCells(cur, hits));
  }
}
