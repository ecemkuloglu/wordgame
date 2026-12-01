import { Trie } from './trie';

/** Shape of assets/dict/tr.json, produced by scripts/build-dictionary.mjs. */
export interface DictionaryFile {
  version: number;
  sources: string;
  count: number;
  /**
   * Uppercase Turkish words, one per line. Familiar everyday words
   * (used for hints) are marked with a leading '*'.
   */
  words: string;
}

const entries = (file: DictionaryFile): string[] => {
  if (file.version !== 2) throw new Error(`Unsupported dictionary version ${file.version}`);
  return file.words.split('\n');
};

export function trieFromDictionary(file: DictionaryFile): Trie {
  return Trie.from(entries(file).map((w) => (w.startsWith('*') ? w.slice(1) : w)));
}

/** Familiar words (for hints), uppercase. */
export function commonWords(file: DictionaryFile): Set<string> {
  return new Set(entries(file).filter((w) => w.startsWith('*')).map((w) => w.slice(1)));
}
