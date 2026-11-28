import { Trie } from '../trie';

describe('Trie', () => {
  const t = Trie.from(['kitap', 'kitaplık', 'ılık', 'ışık', 'iz', 'quiz']);

  it('finds words regardless of input case, using Turkish casing', () => {
    expect(t.isWord('KİTAP')).toBe(true);
    expect(t.isWord('kitap')).toBe(true);
    expect(t.isWord('ILIK')).toBe(true);
    expect(t.isWord('IŞIK')).toBe(true);
  });

  it('keeps dotted and dotless i distinct', () => {
    expect(t.isWord('KITAP')).toBe(false); // dotless I is a different letter
    expect(t.isWord('İLİK')).toBe(false);
  });

  it('answers prefix queries', () => {
    expect(t.hasPrefix('KİT')).toBe(true);
    expect(t.hasPrefix('KİTAPL')).toBe(true);
    expect(t.hasPrefix('KAT')).toBe(false);
    expect(t.isWord('KİTA')).toBe(false);
  });

  it('skips words with non-Turkish letters and counts unique words', () => {
    expect(t.isWord('QUIZ')).toBe(false);
    expect(t.size).toBe(5);
    t.insert('KİTAP');
    expect(t.size).toBe(5);
  });
});
