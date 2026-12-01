import { type LevelDef, Trie, TileFactory, createRng, emptyProgress, gridFromRows } from '@/engine';
import { addMoves, currentWord, dragTo, isCurrentWordValid, newSession, release, shuffleBoard, showHint, type Session } from '../session';

const trie = Trie.from(['kitap', 'kit', 'tak', 'kaz', 'pak', 'ara', 'ana', 'kar', 'nar', 'el', 'ela', 'kale', 'dal', 'zam', 'lam']);
const level = (over: Partial<LevelDef> = {}): LevelDef => ({
  id: 1,
  moves: 3,
  seed: 1,
  goals: [{ kind: 'score', target: 100 }],
  stars: [300, 500],
  ...over,
});

function fixed(lvl = level()): Session {
  const factory = new TileFactory(createRng(3));
  return {
    level: lvl,
    grid: gridFromRows(['KİT', 'ZAP', 'LMR'], factory),
    path: [],
    movesLeft: lvl.moves,
    progress: emptyProgress(),
    words: [],
    status: 'playing',
    feedbackId: 0,
    factory,
  };
}

const drag = (s: Session, cells: [number, number][]) => cells.reduce((acc, [r, c]) => dragTo(acc, { r, c }), s);
const KITAP: [number, number][] = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2]];
const KAZ: [number, number][] = [[0, 0], [1, 1], [1, 0]];

describe('session', () => {
  it('starts a level with a full, playable board and all its moves', () => {
    const s = newSession(level({ moves: 9 }), trie);
    expect([s.grid.rows, s.grid.cols]).toEqual([8, 7]);
    expect(s.movesLeft).toBe(9);
    expect(s.status).toBe('playing');
  });

  it('builds the current word while dragging and knows when it is valid', () => {
    let s = drag(fixed(), [[0, 0], [0, 1], [0, 2]]);
    expect(currentWord(s)).toBe('KİT');
    expect(isCurrentWordValid(s, trie)).toBe(true);
    s = dragTo(s, { r: 0, c: 1 }); // step back
    expect(currentWord(s)).toBe('Kİ');
    expect(isCurrentWordValid(s, trie)).toBe(false);
  });

  it('scores a word, uses a move and records it', () => {
    const s = release(drag(fixed(level({ goals: [{ kind: 'score', target: 9999 }] })), KITAP), trie);
    expect(s.movesLeft).toBe(2);
    expect(s.progress.score).toBeGreaterThan(0);
    expect(s.progress.wordLengths).toEqual([5]);
    expect(s.words[0].word).toBe('KİTAP');
    expect(s.status).toBe('playing');
  });

  it('a rejected word costs no move', () => {
    const s = release(drag(fixed(), [[0, 0], [1, 0], [2, 0]]), trie);
    expect(s.movesLeft).toBe(3);
    expect(s.feedback).toMatchObject({ kind: 'rejected', reason: 'not-a-word' });
  });

  it('wins as soon as all goals are met, with stars and a bonus for unused moves', () => {
    const s = release(drag(fixed(), KITAP), trie);
    expect(s.status).toBe('won');
    expect(s.result!.finalScore).toBe(s.progress.score + 2 * 50);
    expect(s.result!.stars).toBeGreaterThanOrEqual(1);
    // Nothing more can be played after the end.
    expect(dragTo(s, { r: 0, c: 0 })).toBe(s);
  });

  it('loses when the moves run out before the goals are met', () => {
    let s = fixed(level({ moves: 1, goals: [{ kind: 'score', target: 9999 }] }));
    s = release(drag(s, KAZ), trie);
    expect(s.status).toBe('lost');
    expect(s.result).toBeUndefined();
  });

  it('treats a single-tile tap as nothing', () => {
    const s = release(dragTo(fixed(), { r: 0, c: 0 }), trie);
    expect(s.path).toEqual([]);
    expect(s.feedback).toBeUndefined();
  });
});

describe('helpers', () => {
  it('shuffle keeps the same tiles and costs no move', () => {
    const s = newSession(level({ moves: 5 }), trie);
    const after = shuffleBoard(s, trie);
    const ids = (x: Session) => x.grid.cells.flat().map((t) => t!.id).sort((a, b) => a - b);
    expect(ids(after)).toEqual(ids(s));
    expect(after.movesLeft).toBe(5);
  });

  it('hint highlights a real word, and dragging clears it', () => {
    let s = showHint(fixed(level({ goals: [{ kind: 'score', target: 9999 }] })), trie);
    expect(s.hint).toBeDefined();
    expect(trie.isWord(s.hint!.map((p) => s.grid.cells[p.r][p.c]!.letter).join(''))).toBe(true);
    s = dragTo(s, { r: 0, c: 0 });
    expect(s.hint).toBeUndefined();
  });

  it('+moves continues a lost level but not a won one', () => {
    let s = fixed(level({ moves: 1, goals: [{ kind: 'score', target: 9999 }] }));
    s = release(drag(s, KAZ), trie);
    expect(s.status).toBe('lost');
    s = addMoves(s, 5);
    expect([s.status, s.movesLeft]).toEqual(['playing', 5]);
    const won = release(drag(fixed(), KITAP), trie);
    expect(addMoves(won, 5)).toBe(won);
  });
});
