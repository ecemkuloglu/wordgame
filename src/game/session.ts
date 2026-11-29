import {
  type Grid,
  type Pos,
  type Trie,
  TileFactory,
  createGrid,
  createRng,
  ensurePlayable,
  playWord,
  stepPath,
  tileAt,
  wordFromPath,
  MIN_WORD_LENGTH,
} from '@/engine';

export type Feedback =
  | { kind: 'scored'; word: string; score: number; shuffled: boolean }
  | { kind: 'rejected'; word: string; reason: 'too-short' | 'not-a-word' | 'invalid-path' };

/** One play-through of a board. Plain data plus the tile factory; update only via the functions below. */
export interface Session {
  grid: Grid;
  path: Pos[];
  score: number;
  words: { word: string; score: number }[];
  feedback?: Feedback;
  /** Increases on every feedback so the UI can re-trigger its animation for repeats. */
  feedbackId: number;
  factory: TileFactory;
}

export const BOARD_ROWS = 8;
export const BOARD_COLS = 7;

export function newSession(seed: number, trie: Trie, rows = BOARD_ROWS, cols = BOARD_COLS): Session {
  const factory = new TileFactory(createRng(seed));
  const grid = ensurePlayable(createGrid(rows, cols, factory), trie, factory).grid;
  return { grid, path: [], score: 0, words: [], feedbackId: 0, factory };
}

/** The finger is over `pos`: start a path, extend it, or step back one tile. */
export function dragTo(s: Session, pos: Pos): Session {
  if (s.path.length === 0) return tileAt(s.grid, pos) ? { ...s, path: [pos] } : s;
  const path = stepPath(s.grid, s.path, pos);
  return path === s.path ? s : { ...s, path };
}

export function currentWord(s: Session): string {
  return wordFromPath(s.grid, s.path);
}

export function isCurrentWordValid(s: Session, trie: Trie): boolean {
  return s.path.length >= MIN_WORD_LENGTH && trie.isWord(currentWord(s));
}

/** The finger lifted: play the word (if it is long enough to be a real attempt). */
export function release(s: Session, trie: Trie): Session {
  if (s.path.length === 0) return s;
  if (s.path.length === 1) return { ...s, path: [] }; // a tap, not an attempt
  const res = playWord(s.grid, s.path, trie, s.factory);
  const feedbackId = s.feedbackId + 1;
  if (!res.ok) {
    return { ...s, path: [], feedbackId, feedback: { kind: 'rejected', word: res.word, reason: res.reason } };
  }
  return {
    ...s,
    grid: res.grid,
    path: [],
    score: s.score + res.score,
    words: [{ word: res.word, score: res.score }, ...s.words],
    feedbackId,
    feedback: { kind: 'scored', word: res.word, score: res.score, shuffled: res.shuffled },
  };
}
