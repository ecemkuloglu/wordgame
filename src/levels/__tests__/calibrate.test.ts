/**
 * Not a real test: run with CALIBRATE=1 to print suggested move limits and
 * star thresholds for the hand-made levels 1–30 (see src/levels/levels.ts).
 *   CALIBRATE=1 npx jest src/levels/__tests__/calibrate.test.ts
 */
import file from '../../../assets/dict/tr.json';
import { type DictionaryFile, trieFromDictionary } from '@/engine';
import { runBot } from '../bot';
import { HAND_LEVELS } from '../levels';

const round50 = (n: number) => Math.round(n / 50) * 50;

(process.env.CALIBRATE ? it : it.skip)('calibrate', () => {
  const trie = trieFromDictionary(file as DictionaryFile);
  const out: Record<number, { moves: number; stars: [number, number] }> = {};
  for (const l of HAND_LEVELS) {
    const need = runBot({ ...l, moves: 60 }, trie, 'casual');
    if (!need.won) {
      console.log(`level ${l.id}: casual bot cannot win even with 60 moves`);
      continue;
    }
    // A typical player needs about twice what the goal-focused bot needs.
    const moves = Math.min(30, Math.max(8, Math.ceil(need.movesUsed * 1.8) + 2));
    const casual = runBot({ ...l, moves }, trie, 'casual');
    const strong = runBot({ ...l, moves }, trie, 'strong');
    const two = round50(casual.finalScore);
    const three = Math.max(two + 150, round50((casual.finalScore + strong.finalScore) / 2));
    out[l.id] = { moves, stars: [two, three] };
  }
  console.log('CALIBRATION ' + JSON.stringify(out));
});
