/** Turkish alphabet, letter weights and locale-safe helpers. */

export const TR_LETTERS = [
  'A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'Ğ', 'H', 'I', 'İ', 'J', 'K', 'L',
  'M', 'N', 'O', 'Ö', 'P', 'R', 'S', 'Ş', 'T', 'U', 'Ü', 'V', 'Y', 'Z',
] as const;

export type Letter = (typeof TR_LETTERS)[number];

const LETTER_SET = new Set<string>(TR_LETTERS);

/** Uppercase with Turkish rules (i→İ, ı→I). Never use plain toUpperCase on words. */
export function toTrUpper(s: string): string {
  return s.toLocaleUpperCase('tr-TR');
}

/** Lowercase with Turkish rules (I→ı, İ→i). */
export function toTrLower(s: string): string {
  return s.toLocaleLowerCase('tr-TR');
}

/** Normalize a word for dictionary use; returns null if it has non-Turkish letters. */
export function normalizeWord(raw: string): string | null {
  const w = toTrUpper(raw.trim());
  if (w.length === 0) return null;
  for (const ch of w) if (!LETTER_SET.has(ch)) return null;
  return w;
}

export function isTrLetter(ch: string): ch is Letter {
  return LETTER_SET.has(ch);
}

/**
 * Relative spawn weights, based on Turkish letter frequency.
 * Rare/awkward letters (Ğ, J, F) are capped so boards stay playable.
 */
export const LETTER_WEIGHTS: Record<Letter, number> = {
  A: 11.9, E: 8.9, İ: 8.6, N: 7.5, R: 6.7, L: 5.9, I: 5.1, K: 4.7, D: 4.6,
  M: 3.7, Y: 3.3, U: 3.2, T: 3.0, S: 3.0, B: 2.8, O: 2.5, Ü: 1.9, Ş: 1.8,
  Z: 1.5, G: 1.3, Ç: 1.2, H: 1.2, Ğ: 0.6, V: 1.0, C: 1.0, Ö: 0.8, P: 0.9,
  F: 0.4, J: 0.1,
};

/** Base points per letter: common letters are cheap, rare ones are worth more. */
export const LETTER_POINTS: Record<Letter, number> = {
  A: 1, E: 1, İ: 1, N: 1, R: 1, L: 1, I: 2, K: 1, D: 2, M: 2, Y: 2, U: 2,
  T: 2, S: 2, B: 3, O: 2, Ü: 3, Ş: 4, Z: 4, G: 4, Ç: 4, H: 5, Ğ: 7, V: 6,
  C: 4, Ö: 6, P: 5, F: 7, J: 10,
};
