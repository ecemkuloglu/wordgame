import { countLevelIce, countStones } from '@/engine';
import { FIRST_GENERATED, LAST_LEVEL, designLevel, slackFor } from '../design';
import { LEVELS } from '../levels';

const ids = Array.from({ length: LAST_LEVEL - FIRST_GENERATED + 1 }, (_, i) => FIRST_GENERATED + i);

describe('level design rules', () => {
  it('is deterministic', () => {
    expect(designLevel(57)).toEqual(designLevel(57));
    expect(designLevel(57, 1)).not.toEqual(designLevel(57));
  });

  it('ends every block with a three-goal level', () => {
    for (const id of ids.filter((i) => i % 10 === 0)) expect(designLevel(id).goals).toHaveLength(3);
  });

  it('puts ice and stones on the board when the goals ask for them', () => {
    for (const id of ids) {
      const d = { ...designLevel(id), moves: 10, stars: [0, 0] as [number, number] };
      if (d.goals.some((g) => g.kind === 'ice')) expect(countLevelIce(d)).toBeGreaterThan(0);
      if (d.goals.some((g) => g.kind === 'stones')) expect(countStones(d)).toBeGreaterThan(0);
    }
  });

  it('gives fewer spare moves in later blocks, with an easy start and a hard end in each', () => {
    expect(slackFor(95)).toBeLessThan(slackFor(35));
    expect(slackFor(41)).toBeGreaterThan(slackFor(45));
    expect(slackFor(50)).toBeLessThan(slackFor(45));
  });

  it('matches the saved levels (re-run GENERATE=1 after changing the design rules)', () => {
    for (const l of LEVELS.filter((x) => x.id >= FIRST_GENERATED)) {
      const attempt = Math.floor((l.seed - 100 - l.id) / 1000);
      const d = designLevel(l.id, attempt);
      expect({ goals: l.goals, layout: l.layout }).toEqual({ goals: d.goals, layout: d.layout });
    }
  });
});
