import { Trie, TileFactory, createRng, gridFromRows } from '@/engine';
import { currentWord, dragTo, isCurrentWordValid, newSession, release, type Session } from '../session';

const trie = Trie.from(['kitap', 'kit', 'tak', 'kaz', 'pak', 'ara', 'ana', 'kar', 'nar', 'el', 'ela', 'kale', 'dal']);

function fixed(): Session {
  const factory = new TileFactory(createRng(3));
  return { grid: gridFromRows(['KİT', 'ZAP', 'LMR'], factory), path: [], score: 0, words: [], feedbackId: 0, factory };
}

describe('session', () => {
  it('starts with a full, playable board', () => {
    const s = newSession(1, trie);
    expect(s.grid.rows).toBe(8);
    expect(s.grid.cols).toBe(7);
    expect(s.grid.cells.flat().every(Boolean)).toBe(true);
  });

  it('builds the current word while dragging and knows when it is valid', () => {
    let s = fixed();
    for (const p of [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }]) s = dragTo(s, p);
    expect(currentWord(s)).toBe('KİT');
    expect(isCurrentWordValid(s, trie)).toBe(true);
    s = dragTo(s, { r: 0, c: 1 }); // step back
    expect(currentWord(s)).toBe('Kİ');
    expect(isCurrentWordValid(s, trie)).toBe(false);
  });

  it('scores a word on release and records it', () => {
    let s = fixed();
    for (const p of [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 1, c: 1 }, { r: 1, c: 2 }]) s = dragTo(s, p);
    s = release(s, trie);
    expect(s.path).toEqual([]);
    expect(s.score).toBeGreaterThan(0);
    expect(s.words[0].word).toBe('KİTAP');
    expect(s.feedback).toMatchObject({ kind: 'scored', word: 'KİTAP' });
  });

  it('rejects a non-word without changing score or board', () => {
    let s = fixed();
    const before = s.grid;
    for (const p of [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 2, c: 0 }]) s = dragTo(s, p);
    s = release(s, trie);
    expect(s.score).toBe(0);
    expect(s.grid).toBe(before);
    expect(s.feedback).toMatchObject({ kind: 'rejected', reason: 'not-a-word' });
  });

  it('treats a single-tile tap as nothing', () => {
    let s = dragTo(fixed(), { r: 0, c: 0 });
    s = release(s, trie);
    expect(s.path).toEqual([]);
    expect(s.feedback).toBeUndefined();
  });
});
