import { allGoalsDone, emptyProgress, finalScore, goalStatus, starsFor } from '../goals';
import { type LevelDef, countLevelIce, countStones, createLevelGrid, levelFactory } from '../level';
import { countIce } from '../grid';

const def: LevelDef = {
  id: 1,
  moves: 10,
  seed: 7,
  goals: [{ kind: 'score', target: 300 }, { kind: 'ice' }, { kind: 'stones' }, { kind: 'longWords', minLength: 5, count: 2 }],
  layout: ['..o', '.#.', '#@.'],
  stars: [600, 900],
};

describe('levels', () => {
  it('builds the board from the layout', () => {
    const g = createLevelGrid(def, levelFactory(def));
    expect([g.rows, g.cols]).toEqual([3, 3]);
    expect(countIce(g)).toBe(3);
    expect(g.cells[0][2]!.kind).toBe('stone');
    expect(g.cells[2][1]!.kind).toBe('stone');
    expect(countStones(def)).toBe(2);
    expect(countLevelIce(def)).toBe(3);
  });

  it('builds the same board every time', () => {
    const a = createLevelGrid(def, levelFactory(def));
    const b = createLevelGrid(def, levelFactory(def));
    expect(a.cells.flat().map((t) => t!.letter)).toEqual(b.cells.flat().map((t) => t!.letter));
  });
});

describe('goals', () => {
  it('tracks each goal kind and caps progress at the target', () => {
    const p = { score: 350, iceBroken: 1, stonesCollected: 2, wordLengths: [3, 5, 7, 4] };
    const s = def.goals.map((g) => goalStatus(def, g, p));
    expect(s.map((x) => [x.current, x.target, x.done])).toEqual([
      [300, 300, true],
      [1, 3, false],
      [2, 2, true],
      [2, 2, true],
    ]);
    expect(allGoalsDone(def, p)).toBe(false);
    expect(allGoalsDone(def, { ...p, iceBroken: 3 })).toBe(true);
    expect(allGoalsDone(def, emptyProgress())).toBe(false);
  });

  it('adds a bonus for unused moves and awards stars', () => {
    expect(finalScore({ ...emptyProgress(), score: 400 }, 4)).toBe(600);
    expect(starsFor(def, 400)).toBe(1);
    expect(starsFor(def, 600)).toBe(2);
    expect(starsFor(def, 950)).toBe(3);
  });
});
