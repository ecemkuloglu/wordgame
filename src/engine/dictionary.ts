import { Trie } from './trie';

/** Shape of assets/dict/tr.json, produced by scripts/build-dictionary.mjs. */
export interface DictionaryFile {
  version: number;
  sources: string;
  count: number;
  /** Uppercase Turkish words, one per line. */
  words: string;
}

export function trieFromDictionary(file: DictionaryFile): Trie {
  if (file.version !== 1) throw new Error(`Unsupported dictionary version ${file.version}`);
  return Trie.from(file.words.split('\n'));
}
