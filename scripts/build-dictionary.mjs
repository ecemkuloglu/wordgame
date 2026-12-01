#!/usr/bin/env node
/**
 * Builds assets/dict/tr.json, the Turkish word list the game accepts.
 *
 *   node scripts/build-dictionary.mjs [--report]
 *
 * Sources (in scripts/data/):
 *  - Zemberek lexicon (Apache-2.0): root words. Every root is accepted.
 *  - FrequencyWords tr_50k (CC-BY-SA 4.0): common words from subtitles, including
 *    suffixed forms (kitaplar, evde). A common word is accepted only if it starts with
 *    a known root, which filters out names, slang and typos.
 *  - blocklist.txt removes offensive words, not-words.txt removes standalone suffixes (dan, nin),
 *    and extra-words.txt adds missing words.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'scripts/data');
const OUT = path.join(ROOT, 'assets/dict/tr.json');

const MIN_LEN = 3;
const MAX_LEN = 12;
/** Roots of 3+ letters are a strong "starts with a real word" test. */
const MIN_STEM = 3;
/**
 * 2-letter roots (ev, iş, ol, et) are needed for very common words (eve, oldu),
 * but are a weak test, so they only count for the most frequent words.
 */
const SHORT_STEM_MAX_RANK = 15000;

const TR = new Set([...'abcçdefgğhıijklmnoöprsştuüvyz']);
const lower = (s) => s.toLocaleLowerCase('tr-TR');
const upper = (s) => s.toLocaleUpperCase('tr-TR');
/** Strip circumflexes (kâr → kar) so players never need to type them. */
const plain = (s) => s.replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const isTurkish = (w) => [...w].every((ch) => TR.has(ch));
const read = (f) => fs.readFileSync(path.join(DATA, f), 'utf8').split('\n');

const VOWELS = new Set([...'aeıioöuü']);
const SOFT = { p: 'b', ç: 'c', t: 'd', k: 'ğ' };
const BACK = new Set([...'aıou']);
const vowelClass = (ch) => (VOWELS.has(ch) ? (BACK.has(ch) ? 'back' : 'front') : null);
/** Extra stem spellings that suffixed forms use: kitap→kitab(ı), renk→reng(i), burun→burn(u). */
function stemVariants(word, attrs) {
  const out = [word];
  const last = word.at(-1);
  if (word.endsWith('nk')) out.push(word.slice(0, -1) + 'g');
  else if (SOFT[last]) out.push(word.slice(0, -1) + SOFT[last]);
  if (attrs.includes('LastVowelDrop') && word.length >= 4 && VOWELS.has(word.at(-2))) {
    out.push(word.slice(0, -2) + word.at(-1));
  }
  return out;
}

/** Verb stems ending in a/e narrow the vowel before -yor: iste→isti(yor), ara→arı(yor). */
function verbStemVariants(stem) {
  const out = [stem];
  const narrow = { a: ['ı', 'u'], e: ['i', 'ü'] }[stem.at(-1)];
  if (narrow) for (const v of narrow) out.push(stem.slice(0, -1) + v);
  return out;
}

// ---- 1. Roots from Zemberek ------------------------------------------------
const roots = new Set();
/**
 * Stem spelling -> the vowel class ('back' | 'front') its suffixes must follow.
 * Taken from the dictionary word, so dropped vowels (vakit → vakt-i) and
 * loanwords marked InverseHarmony (saat → saat-i) come out right.
 */
const stems = new Map();
function harmonyOf(word, inverse) {
  for (let i = word.length - 1; i >= 0; i--) {
    const c = vowelClass(word[i]);
    if (c) return inverse ? 'front' : c;
  }
  return null;
}
const addStem = (s, cls) => { if (s.length >= 2 && !stems.has(s)) stems.set(s, cls); };
for (const file of ['zemberek/master-dictionary.dict', 'zemberek/non-tdk.dict']) {
  for (const raw of read(file)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^(\S+)\s*(\[.*\])?$/);
    if (!m) continue; // multi-word entries
    const attrs = m[2] ?? '';
    if (/P:(Punc|Dup|Abbrv)/.test(attrs)) continue;
    if (m[1] !== lower(m[1])) continue; // capitalized = proper noun
    const w = plain(lower(m[1]));
    if (!isTurkish(w)) continue;

    // Verbs are listed as infinitives (gelmek): accept the infinitive and the stem (gel).
    const verb = w.match(/^(.+)(mek|mak)$/);
    const forms = verb && !attrs.includes('P:') ? [w, verb[1]] : [w];
    for (const f of forms) {
      if (f.length >= MIN_LEN && f.length <= MAX_LEN) roots.add(f);
      const cls = harmonyOf(f, attrs.includes('InverseHarmony'));
      for (const s of stemVariants(f, attrs)) addStem(s, cls);
    }
    if (verb) for (const s of verbStemVariants(verb[1])) addStem(s, harmonyOf(verb[1], false));
  }
}

// ---- 2. Names to keep out ---------------------------------------------------
const names = new Set(read('zemberek/proper.dict').map((l) => plain(lower(l.trim().split(/\s/)[0] ?? ''))));

// ---- 3. Blocklist -----------------------------------------------------------
const blockExact = new Set();
const blockPrefix = [];
for (const raw of read('blocklist.txt')) {
  const l = lower(raw.trim());
  if (!l || l.startsWith('#')) continue;
  if (l.endsWith('*')) blockPrefix.push(l.slice(0, -1));
  else blockExact.add(l);
}
const notWords = new Set(read('not-words.txt').map((l) => lower(l.trim())).filter((l) => l && !l.startsWith('#')));
const blocked = (w) => notWords.has(w) || blockExact.has(w) || blockPrefix.some((p) => w.startsWith(p));

// ---- 4. Common words from FrequencyWords ------------------------------------

/**
 * Does `rest` look like Turkish suffixes after `stem`? Checks vowel harmony
 * (suffix vowels follow the last vowel; -yor switches to back; -ken/-ki never change),
 * that o/ö only appear inside -yor, and that there are no impossible consonant clusters.
 */
function looksLikeSuffixes(stem, rest, stemClass) {
  if (rest === '') return true;
  let cls = stemClass;
  const stemEndsConsonant = !VOWELS.has(stem.at(-1));
  if (stemEndsConsonant && !VOWELS.has(rest[0]) && rest[1] && !VOWELS.has(rest[1])) return false;
  if (stemEndsConsonant && ![...rest].some((ch) => VOWELS.has(ch))) return false;
  let run = stemEndsConsonant ? 1 : 0;
  for (let i = 0; i < rest.length; ) {
    if (rest.startsWith('yor', i)) { cls = 'back'; run = 0; i += 3; continue; }
    // -(y)abil / -(y)ebil ("can"): its a/e harmonizes, then "bil" keeps its own front i.
    const abil = ['yabil', 'abil', 'yebil', 'ebil'].find((x) => rest.startsWith(x, i));
    if (abil) {
      const need = abil.includes('a') ? 'back' : 'front';
      if (cls && cls !== need) return false;
      cls = 'front'; run = 0; i += abil.length; continue;
    }
    if (rest.startsWith('ken', i) || (rest.startsWith('ki', i) && i + 2 === rest.length)) { run = 0; i += rest.startsWith('ken', i) ? 3 : 2; continue; }
    const ch = rest[i];
    const c = vowelClass(ch);
    if (c) {
      if (ch === 'o' || ch === 'ö') return false;
      if (cls && c !== cls) return false;
      cls = c;
      run = 0;
    } else if (++run >= 3) return false;
    i++;
  }
  return true;
}

function hasKnownStem(w, rank) {
  const shortest = rank <= SHORT_STEM_MAX_RANK ? 2 : MIN_STEM;
  for (let i = w.length; i >= shortest; i--) {
    const stem = w.slice(0, i);
    if (stems.has(stem) && looksLikeSuffixes(stem, w.slice(i), stems.get(stem))) return true;
  }
  return false;
}

const accepted = new Set();
/** Every frequency-list word that ended up in the dictionary: used for hints, which should be familiar words. */
const frequent = new Set();
const rejected = { notTurkish: 0, length: 0, name: [], noStem: [] };
let rank = 0;
for (const raw of read('frequencywords/tr_50k.txt')) {
  rank++;
  const [tok] = raw.trim().split(/\s+/);
  if (!tok) continue;
  const w = plain(lower(tok));
  if (!isTurkish(w)) { rejected.notTurkish++; continue; }
  if (w.length < MIN_LEN || w.length > MAX_LEN) { rejected.length++; continue; }
  if (roots.has(w)) {
    frequent.add(w);
    continue; // already in
  }
  if (names.has(w)) { rejected.name.push(w); continue; }
  if (!hasKnownStem(w, rank)) { rejected.noStem.push(w); continue; }
  accepted.add(w);
  frequent.add(w);
}

// ---- 5. Combine --------------------------------------------------------------
const extra = read('extra-words.txt').map((l) => plain(lower(l.trim()))).filter((l) => l && !l.startsWith('#'));
const all = new Set([...roots, ...accepted, ...extra]);
let removed = 0;
for (const w of all) if (blocked(w)) { all.delete(w); removed++; }

const words = [...all].map(upper).sort((a, b) => a.localeCompare(b, 'tr'));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(
  OUT,
  JSON.stringify({
    version: 2,
    sources: 'Zemberek lexicon (Apache-2.0); FrequencyWords tr_50k by Hermit Dave (CC-BY-SA 4.0)',
    count: words.length,
    // Familiar everyday words (used for hints) are marked with a leading '*'.
    words: words.map((w) => (frequent.has(lower(w)) ? '*' + w : w)).join('\n'),
  }),
);

console.log(`roots: ${roots.size}, common suffixed words: ${accepted.size}, blocked: ${removed}, familiar (for hints): ${words.filter((w) => frequent.has(lower(w))).length}`);
console.log(`total: ${words.length} words -> ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
console.log(`rejected from frequency list: names ${rejected.name.length}, no known root ${rejected.noStem.length}, non-Turkish ${rejected.notTurkish}, length ${rejected.length}`);
if (process.argv.includes('--report')) {
  const sample = (arr) => arr.slice(0, 40).join(' ');
  console.log('\nmost common rejected (no root):', sample(rejected.noStem));
  console.log('\nmost common rejected (name):', sample(rejected.name));
  console.log('\nsample accepted:', sample([...accepted]));
}
