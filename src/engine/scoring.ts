import { LETTER_POINTS, isTrLetter } from './alphabet';
import { type Grid, type Pos, type Special, inBounds, isLetterTile, posKey, tileAt } from './grid';

export const MIN_WORD_LENGTH = 3;

/** Longer words are worth disproportionately more. */
export function lengthMultiplier(len: number): number {
  if (len < MIN_WORD_LENGTH) return 0;
  return Math.min(1 + (len - 3) * 0.5, 4);
}

export function scoreWord(word: string): number {
  let base = 0;
  for (const ch of word) base += isTrLetter(ch) ? LETTER_POINTS[ch] : 0;
  return Math.round(base * 10 * lengthMultiplier([...word].length));
}

/** A long word leaves a special tile behind where the word ended. */
export function specialForLength(len: number): Special | undefined {
  if (len >= 7) return 'row';
  if (len >= 5) return 'bomb';
  return undefined;
}

/**
 * All cells cleared by a word: the path itself, plus the blast of any
 * special tile used in it (bomb = 3×3 around it, row = its whole row).
 * Blasts can chain into other special tiles.
 */
export function cellsToClear(g: Grid, path: Pos[]): Pos[] {
  const out = new Map<string, Pos>();
  const queue = [...path];
  while (queue.length) {
    const p = queue.shift()!;
    const k = posKey(p);
    if (out.has(k) || !inBounds(g, p) || !isLetterTile(tileAt(g, p))) continue; // blasts don't break stones
    out.set(k, p);
    const special = tileAt(g, p)?.special;
    if (special === 'bomb') {
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) queue.push({ r: p.r + dr, c: p.c + dc });
    } else if (special === 'row') {
      for (let c = 0; c < g.cols; c++) queue.push({ r: p.r, c });
    }
  }
  return [...out.values()];
}
