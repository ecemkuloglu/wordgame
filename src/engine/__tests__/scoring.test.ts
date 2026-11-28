import { TileFactory, gridFromRows, posKey } from '../grid';
import { createRng } from '../rng';
import { cellsToClear, lengthMultiplier, scoreWord, specialForLength } from '../scoring';

describe('scoring', () => {
  it('scales with length and rarer letters', () => {
    expect(lengthMultiplier(2)).toBe(0);
    expect(lengthMultiplier(3)).toBe(1);
    expect(lengthMultiplier(5)).toBe(2);
    expect(scoreWord('ARA')).toBe(30);
    expect(scoreWord('KİTAP')).toBeGreaterThan(scoreWord('KİT'));
    expect(scoreWord('ÇAĞ')).toBeGreaterThan(scoreWord('ARA'));
  });

  it('awards special tiles for long words', () => {
    expect(specialForLength(4)).toBeUndefined();
    expect(specialForLength(5)).toBe('bomb');
    expect(specialForLength(7)).toBe('row');
  });

  it('bomb clears the 3×3 around it and chains into a row tile', () => {
    const g = gridFromRows(['ABCD', 'EFGH', 'İJKL', 'MNOP'], new TileFactory(createRng(1)));
    g.cells[1][1] = { ...g.cells[1][1]!, special: 'bomb' };
    g.cells[2][2] = { ...g.cells[2][2]!, special: 'row' };
    const keys = new Set(cellsToClear(g, [{ r: 1, c: 1 }]).map(posKey));
    for (const k of ['0,0', '0,1', '0,2', '1,0', '1,2', '2,0', '2,1', '2,2']) expect(keys.has(k)).toBe(true);
    expect(keys.has('2,3')).toBe(true); // chained from the row tile at (2,2)
    expect(keys.has('3,3')).toBe(false);
  });
});
