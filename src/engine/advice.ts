import type { Goal } from './level';
import type { Grid, Pos } from './grid';
import { scoreWord } from './scoring';
import { findAllWords } from './solver';
import type { Trie } from './trie';

/**
 * How useful is playing `word` along `path` for the unfinished goals?
 * Shared by the hint helper and the test bots.
 * `pointsWeight` scales how much raw points matter (casual play cares less).
 */
export function wordValue(grid: Grid, word: string, path: Pos[], openGoals: Goal[], pointsWeight = 1): number {
  const len = [...word].length;
  const stoneCols = new Map<number, number>(); // column -> row of lowest stone
  grid.cells.forEach((row, r) =>
    row.forEach((t, c) => {
      if (t?.kind === 'stone') stoneCols.set(c, Math.max(r, stoneCols.get(c) ?? -1));
    }),
  );
  let value = scoreWord(word) * pointsWeight + len * 10;
  for (const g of openGoals) {
    if (g.kind === 'ice') value += 300 * path.filter((q) => grid.ice?.[q.r][q.c]).length;
    if (g.kind === 'stones') {
      // Clearing cells under a stone drops it; more columns under stones is better.
      const under = path.filter((q) => stoneCols.has(q.c) && q.r > stoneCols.get(q.c)!);
      value += 200 * under.length + 100 * new Set(under.map((q) => q.c)).size;
    }
    if (g.kind === 'longWords' && len >= g.minLength) value += 600;
  }
  return value;
}

/** The most useful word on the board (up to `maxLen` letters) for these goals, or null. */
export function bestWord(
  grid: Grid,
  trie: Trie,
  openGoals: Goal[],
  maxLen = 6,
  pointsWeight = 1,
  /** Only consider words this accepts (e.g. familiar words for hints). */
  allow: (word: string) => boolean = () => true,
): { word: string; path: Pos[] } | null {
  let best: { word: string; path: Pos[]; value: number } | null = null;
  for (const [word, path] of findAllWords(grid, trie, maxLen)) {
    if (!allow(word)) continue;
    const value = wordValue(grid, word, path, openGoals, pointsWeight);
    if (!best || value > best.value) best = { word, path, value };
  }
  return best && { word: best.word, path: best.path };
}
