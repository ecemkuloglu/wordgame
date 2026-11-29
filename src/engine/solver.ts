import { type Grid, type Pos, isLetterTile, posKey, tileAt } from './grid';
import { MIN_WORD_LENGTH } from './scoring';
import type { Trie } from './trie';

const DIRS = [-1, 0, 1].flatMap((dr) => [-1, 0, 1].map((dc) => [dr, dc])).filter(([a, b]) => a || b);

/**
 * Depth-first search for words on the board, pruned by trie prefixes.
 * Calls `visit` for each word path found; return true from `visit` to stop.
 */
function search(g: Grid, trie: Trie, maxLen: number, visit: (word: string, path: Pos[]) => boolean): void {
  const used = new Set<string>();
  const path: Pos[] = [];
  let stop = false;

  const dfs = (p: Pos, prefix: string) => {
    if (stop) return;
    const t = tileAt(g, p);
    if (!isLetterTile(t) || used.has(posKey(p))) return;
    const word = prefix + t.letter;
    if (!trie.hasPrefix(word)) return;
    used.add(posKey(p));
    path.push(p);
    if (word.length >= MIN_WORD_LENGTH && trie.isWord(word) && visit(word, path.slice())) stop = true;
    if (word.length < maxLen) for (const [dr, dc] of DIRS) dfs({ r: p.r + dr, c: p.c + dc }, word);
    path.pop();
    used.delete(posKey(p));
  };

  for (let r = 0; r < g.rows && !stop; r++) for (let c = 0; c < g.cols && !stop; c++) dfs({ r, c }, '');
}

/** Returns the path of any valid word on the board, or null if the board is dead. */
export function findAnyWord(g: Grid, trie: Trie, maxLen = 10): Pos[] | null {
  let found: Pos[] | null = null;
  search(g, trie, maxLen, (_w, path) => {
    found = path;
    return true;
  });
  return found;
}

/** Every distinct word on the board with one path for it (for hints and level tuning). */
export function findAllWords(g: Grid, trie: Trie, maxLen = 8): Map<string, Pos[]> {
  const words = new Map<string, Pos[]>();
  search(g, trie, maxLen, (w, path) => {
    if (!words.has(w)) words.set(w, path);
    return false;
  });
  return words;
}

/** Path of a word (up to `maxLen` letters) that uses at least one of the `targets` cells, or null. */
export function findWordThrough(g: Grid, trie: Trie, targets: Pos[], maxLen = 4): Pos[] | null {
  const keys = new Set(targets.map(posKey));
  let found: Pos[] | null = null;
  search(g, trie, maxLen, (_w, path) => {
    if (!path.some((p) => keys.has(posKey(p)))) return false;
    found = path;
    return true;
  });
  return found;
}
