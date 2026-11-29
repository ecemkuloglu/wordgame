import { type DictionaryFile, type Trie, trieFromDictionary } from '@/engine';

let trie: Trie | null = null;

/** The Turkish dictionary, built once on first use (about 0.1 s on a laptop). */
export function getTrie(): Trie {
  if (!trie) {
    trie = trieFromDictionary(require('../../assets/dict/tr.json') as DictionaryFile);
  }
  return trie;
}
