import { LETTER_POINTS, LETTER_WEIGHTS, TR_LETTERS, normalizeWord, toTrLower, toTrUpper } from '../alphabet';

describe('alphabet', () => {
  it('has the 29 Turkish letters with weights and points', () => {
    expect(TR_LETTERS).toHaveLength(29);
    for (const l of TR_LETTERS) {
      expect(LETTER_WEIGHTS[l]).toBeGreaterThan(0);
      expect(LETTER_POINTS[l]).toBeGreaterThan(0);
    }
  });

  it('uppercases and lowercases with Turkish rules', () => {
    expect(toTrUpper('istanbul ılık')).toBe('İSTANBUL ILIK');
    expect(toTrLower('IŞIK İNCİ')).toBe('ışık inci');
  });

  it('normalizes words and rejects non-Turkish letters', () => {
    expect(normalizeWord(' çiçek ')).toBe('ÇİÇEK');
    expect(normalizeWord('ağaç')).toBe('AĞAÇ');
    expect(normalizeWord('quiz')).toBeNull(); // Q is not Turkish
    expect(normalizeWord('wax')).toBeNull();
    expect(normalizeWord('')).toBeNull();
  });
});
