import { TileFactory, countIce, gridFromRows, shuffleGrid, type Grid } from '../grid';
import { canExtend } from '../path';
import { createRng } from '../rng';
import { cellsToClear } from '../scoring';
import { findAllWords, findWordThrough } from '../solver';
import { Trie } from '../trie';
import { collectStones, ensurePlayable, playWord } from '../turn';

const trie = Trie.from(['kitap', 'kit', 'tak', 'kaz', 'pak', 'ara', 'ana', 'kar', 'nar', 'kale', 'dal', 'elma', 'ela', 'lam']);

function withStone(g: Grid, f: TileFactory, r: number, c: number): Grid {
  g.cells[r][c] = f.makeStone();
  return g;
}

describe('stones', () => {
  it('cannot be used in words and are skipped by the solver', () => {
    const f = new TileFactory(createRng(1));
    const g = withStone(gridFromRows(['KİT', 'ZAP', 'LMR'], f), f, 0, 1);
    expect(canExtend(g, [{ r: 0, c: 0 }], { r: 0, c: 1 })).toBe(false);
    expect([...findAllWords(g, trie).keys()]).not.toContain('KİT');
  });

  it('are not destroyed by a bomb blast', () => {
    const f = new TileFactory(createRng(1));
    const g = withStone(gridFromRows(['ABC', 'DEF', 'GHİ'], f), f, 0, 0);
    g.cells[1][1] = { ...g.cells[1][1]!, special: 'bomb' };
    const keys = cellsToClear(g, [{ r: 1, c: 1 }]).map((p) => `${p.r},${p.c}`);
    expect(keys).toHaveLength(8);
    expect(keys).not.toContain('0,0');
  });

  it('are collected when they reach the bottom row, and the column falls again', () => {
    const f = new TileFactory(createRng(1));
    let g = gridFromRows(['AB', 'CD', 'EF'], f);
    g = withStone(withStone(g, f, 1, 0), f, 2, 0);
    const res = collectStones(g);
    expect(res.count).toBe(2);
    expect(res.grid.cells[2][0]!.letter).toBe('A');
    expect(res.grid.cells[0][0]).toBeNull();
  });

  it('fall and get collected after a word clears the tiles below them', () => {
    const f = new TileFactory(createRng(4));
    // Stone at top of column 0; ARA down column 0 below it.
    let g = gridFromRows(['XKL', 'AMZ', 'RPÇ', 'AŞÇ'].map((r) => r.replace('X', 'B')), f);
    g = withStone(g, f, 0, 0);
    const res = playWord(g, [{ r: 1, c: 0 }, { r: 2, c: 0 }, { r: 3, c: 0 }], trie, f);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.stonesCollected).toBe(1);
      expect(res.grid.cells.flat().some((t) => t?.kind === 'stone')).toBe(false);
    }
  });

  it('stay in place when the board is shuffled', () => {
    const f = new TileFactory(createRng(2));
    const g = withStone(gridFromRows(['ABC', 'DEF', 'GHİ'], f), f, 1, 1);
    const s = shuffleGrid(g, createRng(5));
    expect(s.cells[1][1]!.kind).toBe('stone');
  });
});

describe('ice', () => {
  it('breaks when the tile on it is cleared, and stays with the cell', () => {
    const f = new TileFactory(createRng(3));
    const g = gridFromRows(['KİT', 'ZAP', 'LMR'], f);
    g.ice = [
      [true, false, false],
      [false, true, false],
      [false, false, true],
    ];
    expect(countIce(g)).toBe(3);
    const res = playWord(g, [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 1, c: 1 }, { r: 1, c: 2 }], trie, f);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.iceBroken).toBe(2);
    expect(countIce(res.grid)).toBe(1);
    expect(res.grid.ice![2][2]).toBe(true);
    expect(g.ice[0][0]).toBe(true); // input not mutated
  });
});

describe('stuck stones', () => {
  it('re-rolls the letters under a stone that no word can reach', () => {
    const f = new TileFactory(createRng(8));
    // Stone at (1,1); below it only Ç/J/F/Ğ letters that make no word with their neighbours.
    let g = gridFromRows(['ARA', 'ÇJÇ', 'ÇFÇ', 'ĞJĞ'], f);
    g = withStone(g, f, 1, 1);
    const below = [{ r: 2, c: 1 }, { r: 3, c: 1 }];
    expect(findWordThrough(g, trie, below)).toBeNull();
    const fixed = ensurePlayable(g, trie, f).grid;
    expect(fixed.cells[1][1]!.kind).toBe('stone');
    expect(findWordThrough(fixed, trie, below)).not.toBeNull();
  });
});
