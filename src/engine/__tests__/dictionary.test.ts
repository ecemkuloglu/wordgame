import file from '../../../assets/dict/tr.json';
import { type DictionaryFile, commonWords, trieFromDictionary } from '../dictionary';
import { TileFactory, createGrid } from '../grid';
import { createRng } from '../rng';
import { findAllWords, findAnyWord } from '../solver';
import { normalizeWord } from '../alphabet';

const dict = file as DictionaryFile;
const trie = trieFromDictionary(dict);

describe('Turkish dictionary (real data)', () => {
  it('loads every word', () => {
    expect(dict.count).toBeGreaterThan(50000);
    expect(trie.size).toBe(dict.count);
  });

  it('stores only normalized Turkish words of 3–12 letters', () => {
    for (const entry of dict.words.split('\n')) {
      const w = entry.replace(/^\*/, '');
      expect(normalizeWord(w)).toBe(w);
      expect([...w].length).toBeGreaterThanOrEqual(3);
      expect([...w].length).toBeLessThanOrEqual(12);
    }
  });

  it.each([
    'kitap', 'kitaplar', 'kitabı', 'evde', 'eve', 'oldu', 'istiyorum', 'gel', 'ağzı',
    'rengi', 'saati', 'vakti', 'yapabilir', 'teşekkürler', 'çiçek', 'ağaç', 'ışık', 'ılık',
  ])('accepts common word %s', (w) => {
    expect(trie.isWord(w)).toBe(true);
  });

  it.each(['john', 'delko', 'katz', 'amk', 'orospu', 'piç'])('rejects %s', (w) => {
    expect(trie.isWord(w)).toBe(false);
  });

  it('gives random boards plenty of words', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const g = createGrid(8, 7, new TileFactory(createRng(seed)));
      expect(findAnyWord(g, trie)).not.toBeNull();
      expect(findAllWords(g, trie).size).toBeGreaterThan(10);
    }
  });
});

describe('familiar words (for hints)', () => {
  const common = commonWords(dict);
  it('includes everyday words and leaves out rare ones', () => {
    for (const w of ['KİTAP', 'EVDE', 'GELİYORUM', 'ARABA']) expect(common.has(w)).toBe(true);
    expect(common.has('FLEBİT')).toBe(false);
    expect(common.size).toBeGreaterThan(20000);
    for (const w of common) expect(trie.isWord(w)).toBe(true);
  });
});
