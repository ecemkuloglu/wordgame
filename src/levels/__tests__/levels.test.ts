import file from '../../../assets/dict/tr.json';
import { type DictionaryFile, levelSize, trieFromDictionary } from '@/engine';
import { runBot } from '../bot';
import { LEVELS, getLevel } from '../levels';

const trie = trieFromDictionary(file as DictionaryFile);

describe('level data', () => {
  it('has levels 1–100 in order', () => {
    expect(LEVELS.map((l) => l.id)).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    expect(getLevel(7)?.id).toBe(7);
  });

  it.each(LEVELS.map((l) => [l.id, l] as const))('level %i is well-formed', (_id, l) => {
    expect(l.goals.length).toBeGreaterThan(0);
    expect(l.moves).toBeGreaterThanOrEqual(8);
    expect(l.stars[1]).toBeGreaterThan(l.stars[0]);
    if (l.layout) {
      const { cols } = levelSize(l);
      expect(l.layout.every((row) => row.length === cols && /^[.#o@]+$/.test(row))).toBe(true);
      const needs = (ch: string) => l.layout!.join('').includes(ch);
      if (l.goals.some((g) => g.kind === 'ice')) expect(needs('#') || needs('@')).toBe(true);
      if (l.goals.some((g) => g.kind === 'stones')) expect(needs('o') || needs('@')).toBe(true);
    }
  });
});

describe('every level can be won by a casual player', () => {
  it.each(LEVELS.map((l) => [l.id, l] as const))('level %i', (_id, l) => {
    const r = runBot(l, trie, 'casual');
    expect(r.won).toBe(true);
  });
});
