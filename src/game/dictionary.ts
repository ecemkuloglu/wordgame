import { type DictionaryFile, type Trie, commonWords, trieFromDictionary } from '@/engine';

let trie: Trie | null = null;
let common: Set<string> | null = null;

const file = () => require('../../assets/dict/tr.json') as DictionaryFile;

/** The Turkish dictionary, built once on first use (about 0.1 s on a laptop). */
export function getTrie(): Trie {
  if (!trie) {
    trie = trieFromDictionary(file());
  }
  return trie;
}

/** Familiar everyday words, used to pick hints the player will recognise. */
export function getCommonWords(): Set<string> {
  if (!common) common = commonWords(file());
  return common;
}
