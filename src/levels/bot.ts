import {
  type LevelDef,
  type Progress,
  type Trie,
  allGoalsDone,
  bestWord,
  createLevelGrid,
  emptyProgress,
  ensurePlayable,
  finalScore,
  goalStatus,
  levelFactory,
  playWord,
} from '@/engine';

export interface BotResult {
  won: boolean;
  movesUsed: number;
  finalScore: number;
  progress: Progress;
}

export type BotSkill = 'casual' | 'strong';

/**
 * A greedy test player used to check that levels can be won.
 * - casual: only 3–4 letter words (like a typical player), still aims at the goals.
 * - strong: words up to 6 letters, also chases points.
 * Each candidate word is valued by how much it helps the unfinished goals.
 */
export function runBot(def: LevelDef, trie: Trie, skill: BotSkill = 'casual'): BotResult {
  const pointsWeight = skill === 'casual' ? 0.2 : 1;
  const factory = levelFactory(def);
  let grid = ensurePlayable(createLevelGrid(def, factory), trie, factory).grid;
  const p = emptyProgress();
  let moves = 0;

  while (moves < def.moves && !allGoalsDone(def, p)) {
    const open = def.goals.filter((g) => !goalStatus(def, g, p).done);
    // A casual player sticks to short words, but will look for a long one when a goal asks for it.
    const longGoal = open.find((g) => g.kind === 'longWords');
    const maxLen = skill === 'strong' ? 6 : Math.max(4, longGoal?.kind === 'longWords' ? longGoal.minLength : 0);
    const best = bestWord(grid, trie, open, maxLen, pointsWeight);
    if (!best) break;

    const res = playWord(grid, best.path, trie, factory);
    if (!res.ok) break;
    grid = res.grid;
    moves++;
    p.score += res.score;
    p.iceBroken += res.iceBroken;
    p.stonesCollected += res.stonesCollected;
    p.wordLengths.push([...res.word].length);
  }
  const won = allGoalsDone(def, p);
  return { won, movesUsed: moves, finalScore: won ? finalScore(p, def.moves - moves) : p.score, progress: p };
}
