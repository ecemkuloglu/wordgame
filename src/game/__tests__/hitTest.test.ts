import { cellAt, cellCenter } from '../hitTest';

const l = { rows: 8, cols: 7, tile: 40, gap: 6 };

describe('cellAt', () => {
  it('maps a tile centre to its cell', () => {
    const p = cellCenter(l, { r: 3, c: 2 });
    expect(cellAt(l, p.x, p.y)).toEqual({ r: 3, c: 2 });
  });

  it('ignores the corners and gaps so diagonals do not clip neighbours', () => {
    const o = cellCenter(l, { r: 0, c: 0 });
    expect(cellAt(l, o.x + 19, o.y + 19)).toBeNull(); // near the corner
    expect(cellAt(l, 43, 20)).toBeNull(); // in the gap
    expect(cellAt(l, o.x + 15, o.y)).toEqual({ r: 0, c: 0 });
  });

  it('returns null outside the board', () => {
    expect(cellAt(l, -5, 10)).toBeNull();
    expect(cellAt(l, 10, 8 * 46 + 5)).toBeNull();
  });
});
