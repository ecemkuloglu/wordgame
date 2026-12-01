import {
  type Grid,
  type LevelDef,
  type Pos,
  type Progress,
  type TileFactory,
  type Trie,
  allGoalsDone,
  bestWord,
  goalStatus,
  shuffleGrid,
  createLevelGrid,
  emptyProgress,
  ensurePlayable,
  finalScore,
  levelFactory,
  playWord,
  starsFor,
  stepPath,
  isLetterTile,
  tileAt,
  wordFromPath,
  MIN_WORD_LENGTH,
} from '@/engine';

export type Feedback =
  | { kind: 'scored'; word: string; score: number; shuffled: boolean }
  | { kind: 'rejected'; word: string; reason: 'too-short' | 'not-a-word' | 'invalid-path' };

export type Status = 'playing' | 'won' | 'lost';

/** One attempt at a level. Plain data plus the tile factory; update only via the functions below. */
export interface Session {
  level: LevelDef;
  grid: Grid;
  path: Pos[];
  movesLeft: number;
  progress: Progress;
  words: { word: string; score: number }[];
  status: Status;
  /** Set when the level is won. */
  result?: { finalScore: number; stars: 1 | 2 | 3 };
  feedback?: Feedback;
  /** Path of a hinted word to highlight, cleared when the player starts dragging. */
  hint?: Pos[];
  /** Increases on every feedback so the UI can re-trigger its animation for repeats. */
  feedbackId: number;
  factory: TileFactory;
}

export function newSession(level: LevelDef, trie: Trie): Session {
  const factory = levelFactory(level);
  const grid = ensurePlayable(createLevelGrid(level, factory), trie, factory).grid;
  return {
    level,
    grid,
    path: [],
    movesLeft: level.moves,
    progress: emptyProgress(),
    words: [],
    status: 'playing',
    feedbackId: 0,
    factory,
  };
}

/** The finger is over `pos`: start a path, extend it, or step back one tile. */
export function dragTo(s: Session, pos: Pos): Session {
  if (s.status !== 'playing') return s;
  if (s.path.length === 0) return isLetterTile(tileAt(s.grid, pos)) ? { ...s, path: [pos], hint: undefined } : s;
  const path = stepPath(s.grid, s.path, pos);
  return path === s.path ? s : { ...s, path };
}

export function currentWord(s: Session): string {
  return wordFromPath(s.grid, s.path);
}

export function isCurrentWordValid(s: Session, trie: Trie): boolean {
  return s.path.length >= MIN_WORD_LENGTH && trie.isWord(currentWord(s));
}

/**
 * The finger lifted: play the word. Only accepted words use a move.
 * Checks for a win after every word, and a loss when the moves run out.
 */
export function release(s: Session, trie: Trie): Session {
  if (s.path.length === 0) return s;
  if (s.status !== 'playing' || s.path.length === 1) return { ...s, path: [] }; // a tap, not an attempt
  const res = playWord(s.grid, s.path, trie, s.factory);
  const feedbackId = s.feedbackId + 1;
  if (!res.ok) {
    return { ...s, path: [], feedbackId, feedback: { kind: 'rejected', word: res.word, reason: res.reason } };
  }

  const progress: Progress = {
    score: s.progress.score + res.score,
    iceBroken: s.progress.iceBroken + res.iceBroken,
    stonesCollected: s.progress.stonesCollected + res.stonesCollected,
    wordLengths: [...s.progress.wordLengths, [...res.word].length],
  };
  const movesLeft = s.movesLeft - 1;
  const won = allGoalsDone(s.level, progress);
  const status: Status = won ? 'won' : movesLeft === 0 ? 'lost' : 'playing';
  const total = finalScore(progress, movesLeft);

  return {
    ...s,
    grid: res.grid,
    path: [],
    movesLeft,
    progress,
    status,
    result: won ? { finalScore: total, stars: starsFor(s.level, total) } : undefined,
    words: [{ word: res.word, score: res.score }, ...s.words],
    feedbackId,
    feedback: { kind: 'scored', word: res.word, score: res.score, shuffled: res.shuffled },
  };
}

// ---- Helpers (paid for with coins by the caller) ------------------------------

/** Rearrange the letters on the board (stones stay put). Costs no move. */
export function shuffleBoard(s: Session, trie: Trie): Session {
  if (s.status !== 'playing') return s;
  const grid = ensurePlayable(shuffleGrid(s.grid, s.factory.random), trie, s.factory).grid;
  return { ...s, grid, path: [], hint: undefined };
}

/**
 * Highlight the word that helps the unfinished goals most (up to 6 letters),
 * preferring familiar words when a `familiar` set is given.
 */
export function showHint(s: Session, trie: Trie, familiar?: Set<string>): Session {
  if (s.status !== 'playing') return s;
  const open = s.level.goals.filter((g) => !goalStatus(s.level, g, s.progress).done);
  const best =
    (familiar && bestWord(s.grid, trie, open, 6, 1, (w) => familiar.has(w))) || bestWord(s.grid, trie, open, 6);
  return best ? { ...s, hint: best.path } : s;
}

/** Add moves; also continues a lost level. */
export function addMoves(s: Session, n: number): Session {
  if (s.status === 'won') return s;
  return { ...s, movesLeft: s.movesLeft + n, status: 'playing' };
}
