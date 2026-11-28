import { TileFactory, applyGravity, clearCells, createGrid, gridFromRows, refill, shuffleGrid } from '../grid';
import { createRng } from '../rng';

const letters = (g: ReturnType<typeof gridFromRows>) =>
  g.cells.map((row) => row.map((t) => t?.letter ?? '.').join(''));

describe('grid', () => {
  it('creates the same board for the same seed', () => {
    const a = createGrid(8, 7, new TileFactory(createRng(42)));
    const b = createGrid(8, 7, new TileFactory(createRng(42)));
    expect(letters(a)).toEqual(letters(b));
    expect(a.rows).toBe(8);
    expect(a.cols).toBe(7);
  });

  it('drops tiles down into holes, keeping column order', () => {
    const f = new TileFactory(createRng(1));
    const g = gridFromRows(['ABC', 'DEF', 'GHİ'], f);
    const cleared = clearCells(g, [{ r: 1, c: 0 }, { r: 2, c: 0 }, { r: 2, c: 2 }]);
    expect(letters(cleared)).toEqual(['ABC', '.EF', '.H.']);
    expect(letters(applyGravity(cleared))).toEqual(['.B.', '.EC', 'AHF']);
  });

  it('keeps tile ids when tiles fall so the UI can animate them', () => {
    const f = new TileFactory(createRng(1));
    const g = gridFromRows(['A', 'B'], f);
    const topId = g.cells[0][0]!.id;
    const fallen = applyGravity(clearCells(g, [{ r: 1, c: 0 }]));
    expect(fallen.cells[1][0]!.id).toBe(topId);
  });

  it('refills empty cells with new tiles and does not mutate the input', () => {
    const f = new TileFactory(createRng(7));
    const g = gridFromRows(['AB', 'CD'], f);
    const holes = applyGravity(clearCells(g, [{ r: 0, c: 0 }, { r: 1, c: 0 }]));
    const full = refill(holes, f);
    expect(full.cells.flat().every(Boolean)).toBe(true);
    expect(holes.cells[0][0]).toBeNull();
    const ids = full.cells.flat().map((t) => t!.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('shuffle keeps the same multiset of tiles', () => {
    const f = new TileFactory(createRng(3));
    const g = createGrid(5, 5, f);
    const s = shuffleGrid(g, createRng(9));
    const sortIds = (x: typeof g) => x.cells.flat().map((t) => t!.id).sort((a, b) => a - b);
    expect(sortIds(s)).toEqual(sortIds(g));
  });
});
