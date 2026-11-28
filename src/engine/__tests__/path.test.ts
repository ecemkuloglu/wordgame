import { TileFactory, gridFromRows } from '../grid';
import { canExtend, isAdjacent, isValidPath, stepPath, wordFromPath } from '../path';
import { createRng } from '../rng';

const g = gridFromRows(['KİT', 'ZAP', 'LMR'], new TileFactory(createRng(1)));

describe('path', () => {
  it('treats all 8 neighbours as adjacent', () => {
    expect(isAdjacent({ r: 1, c: 1 }, { r: 0, c: 0 })).toBe(true);
    expect(isAdjacent({ r: 1, c: 1 }, { r: 2, c: 2 })).toBe(true);
    expect(isAdjacent({ r: 0, c: 0 }, { r: 0, c: 2 })).toBe(false);
    expect(isAdjacent({ r: 1, c: 1 }, { r: 1, c: 1 })).toBe(false);
  });

  it('spells words along a path, including diagonals', () => {
    const path = [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 1, c: 1 }, { r: 1, c: 2 }];
    expect(isValidPath(g, path)).toBe(true);
    expect(wordFromPath(g, path)).toBe('KİTAP');
  });

  it('rejects reusing a tile or jumping', () => {
    expect(canExtend(g, [{ r: 0, c: 0 }, { r: 0, c: 1 }], { r: 0, c: 0 })).toBe(false);
    expect(isValidPath(g, [{ r: 0, c: 0 }, { r: 2, c: 2 }])).toBe(false);
    expect(canExtend(g, [], { r: 5, c: 5 })).toBe(false);
  });

  it('backs up one step when the drag returns to the previous tile', () => {
    let p = stepPath(g, [], { r: 0, c: 0 });
    p = stepPath(g, p, { r: 0, c: 1 });
    p = stepPath(g, p, { r: 0, c: 0 });
    expect(p).toEqual([{ r: 0, c: 0 }]);
    p = stepPath(g, p, { r: 2, c: 2 }); // not adjacent: ignored
    expect(p).toEqual([{ r: 0, c: 0 }]);
  });
});
