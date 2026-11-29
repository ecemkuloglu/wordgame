import { type Goal, type LevelDef, countLevelIce, countStones } from './level';

/** Everything the goals need to know, accumulated over a level. */
export interface Progress {
  score: number;
  iceBroken: number;
  stonesCollected: number;
  /** Length of every accepted word, in order. */
  wordLengths: number[];
}

export const emptyProgress = (): Progress => ({ score: 0, iceBroken: 0, stonesCollected: 0, wordLengths: [] });

export interface GoalStatus {
  goal: Goal;
  current: number;
  target: number;
  done: boolean;
}

export function goalStatus(def: LevelDef, goal: Goal, p: Progress): GoalStatus {
  let current: number;
  let target: number;
  switch (goal.kind) {
    case 'score':
      current = p.score;
      target = goal.target;
      break;
    case 'ice':
      current = p.iceBroken;
      target = countLevelIce(def);
      break;
    case 'stones':
      current = p.stonesCollected;
      target = countStones(def);
      break;
    case 'longWords':
      current = p.wordLengths.filter((n) => n >= goal.minLength).length;
      target = goal.count;
      break;
  }
  return { goal, current: Math.min(current, target), target, done: current >= target };
}

export function allGoalsDone(def: LevelDef, p: Progress): boolean {
  return def.goals.every((g) => goalStatus(def, g, p).done);
}

/** Points added per unused move when a level is won. */
export const MOVE_BONUS = 50;

export function finalScore(p: Progress, movesLeft: number): number {
  return p.score + movesLeft * MOVE_BONUS;
}

export function starsFor(def: LevelDef, score: number): 1 | 2 | 3 {
  if (score >= def.stars[1]) return 3;
  if (score >= def.stars[0]) return 2;
  return 1;
}

/** Short Turkish label for a goal, e.g. "5+ harfli kelime". */
export function goalLabel(goal: Goal): string {
  switch (goal.kind) {
    case 'score':
      return 'Puan';
    case 'ice':
      return 'Buz';
    case 'stones':
      return 'Taş';
    case 'longWords':
      return `${goal.minLength}+ harf`;
  }
}
