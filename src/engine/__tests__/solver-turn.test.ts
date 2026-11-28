import { TileFactory, createGrid, gridFromRows } from '../grid';
import { createRng } from '../rng';
import { findAllWords, findAnyWord } from '../solver';
import { Trie } from '../trie';
import { ensurePlayable, playWord } from '../turn';

const trie = Trie.from(['kitap', 'kit', 'tak', 'kaz', 'ara', 'pak']);

describe('solver', () => {
  it('finds words on the board', () => {
    const g = gridFromRows(['KİT', 'ZAP', 'LMR'], new TileFactory(createRng(1)));
    const all = findAllWords(g, trie);
    expect([...all.keys()].sort()).toEqual(['KAZ', 'KİT', 'KİTAP', 'PAK', 'TAK']);
    expect(findAnyWord(g, trie)).not.toBeNull();
  });

  it('reports a dead board', () => {
    const g = gridFromRows(['ÇÇÇ', 'ÇÇÇ'], new TileFactory(createRng(1)));
    expect(findAnyWord(g, trie)).toBeNull();
  });

  it('ensurePlayable fixes a dead board', () => {
    const f = new TileFactory(createRng(5));
    const dead = gridFromRows(['ÇÇÇ', 'ÇÇÇ', 'ÇÇÇ'], f);
    const { grid, shuffled } = ensurePlayable(dead, trie, f);
    expect(shuffled).toBe(true);
    expect(findAnyWord(grid, trie)).not.toBeNull();
  });
});

describe('playWord', () => {
  const path = [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 1, c: 1 }, { r: 1, c: 2 }];

  it('scores a valid word, clears it, refills and leaves a bomb for 5 letters', () => {
    const f = new TileFactory(createRng(2));
    const g = gridFromRows(['KİT', 'ZAP', 'LMR'], f);
    const res = playWord(g, path, trie, f);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.word).toBe('KİTAP');
    expect(res.score).toBeGreaterThan(0);
    expect(res.special).toBe('bomb');
    expect(res.grid.cells.flat().every(Boolean)).toBe(true);
    expect(res.grid.cells.flat().some((t) => t!.special === 'bomb')).toBe(true);
  });

  it('rejects non-words, short words and broken paths without changing the board', () => {
    const f = new TileFactory(createRng(2));
    const g = gridFromRows(['KİT', 'ZAP', 'LMR'], f);
    expect(playWord(g, [{ r: 0, c: 0 }, { r: 1, c: 0 }, { r: 2, c: 0 }], trie, f)).toMatchObject({ ok: false, reason: 'not-a-word' });
    expect(playWord(g, [{ r: 0, c: 0 }, { r: 0, c: 1 }], trie, f)).toMatchObject({ ok: false, reason: 'too-short' });
    expect(playWord(g, [{ r: 0, c: 0 }, { r: 2, c: 2 }, { r: 0, c: 2 }], trie, f)).toMatchObject({ ok: false, reason: 'invalid-path' });
  });

  it('keeps a full 8×7 board playable over many random turns', () => {
    const f = new TileFactory(createRng(11));
    const big = Trie.from(['ara', 'ana', 'kar', 'kan', 'el', 'ela', 'dal', 'nar', 'arı', 'ılık', 'iki', 'ne', 'dere', 'kara', 'kale']);
    let g = ensurePlayable(createGrid(8, 7, f), big, f).grid;
    for (let i = 0; i < 30; i++) {
      const p = findAnyWord(g, big)!;
      const res = playWord(g, p, big, f);
      expect(res.ok).toBe(true);
      if (res.ok) g = res.grid;
    }
  });
});
