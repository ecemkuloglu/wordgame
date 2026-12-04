import type { LevelDef } from '@/engine';
import generated from './generated.json';

/*
 * The first 30 levels. Layout key: '.' tile, '#' tile on ice, 'o' stone, '@' stone on ice.
 * Every level is checked by src/levels/__tests__/levels.test.ts: a greedy bot
 * (max 6-letter words) must win with a good share of its moves left over.
 * Stars: the bot's final scores were used to set the 2- and 3-star thresholds.
 */

const plain = (...rows: string[]) => rows;

/** Levels 1–30, made by hand. */
export const HAND_LEVELS: LevelDef[] = [
  // 1–6: learn to make words, then longer words
  { id: 1, moves: 8, seed: 101, goals: [{ kind: 'score', target: 300 }], stars: [650, 800] },
  { id: 2, moves: 8, seed: 102, goals: [{ kind: 'score', target: 500 }], stars: [800, 950] },
  { id: 3, moves: 8, seed: 103, goals: [{ kind: 'longWords', minLength: 4, count: 3 }], stars: [650, 900] },
  { id: 4, moves: 11, seed: 104, goals: [{ kind: 'score', target: 750 }], stars: [1150, 1300] },
  { id: 5, moves: 8, seed: 105, goals: [{ kind: 'longWords', minLength: 5, count: 2 }], stars: [850, 1000] },
  { id: 6, moves: 19, seed: 106, goals: [{ kind: 'score', target: 1000 }, { kind: 'longWords', minLength: 4, count: 4 }], stars: [1600, 1750] },

  // 7–10: ice
  {
    id: 7, moves: 8, seed: 107, goals: [{ kind: 'ice' }], stars: [600, 750],
    layout: plain('.......', '.......', '.......', '.......', '.......', '.......', '.......', '..###..'),
  },
  {
    id: 8, moves: 8, seed: 108, goals: [{ kind: 'ice' }], stars: [650, 850],
    layout: plain('.......', '.......', '.......', '.......', '.......', '.......', '.#####.', '..###..'),
  },
  {
    id: 9, moves: 13, seed: 109, goals: [{ kind: 'ice' }, { kind: 'score', target: 700 }], stars: [1100, 1250],
    layout: plain('.......', '.......', '.......', '...#...', '..###..', '...#...', '.......', '.......'),
  },
  { id: 10, moves: 8, seed: 110, goals: [{ kind: 'longWords', minLength: 5, count: 3 }], stars: [950, 1100] },

  // 11–15: stones
  {
    id: 11, moves: 8, seed: 111, goals: [{ kind: 'stones' }], stars: [500, 1300],
    layout: plain('.......', '.......', '.......', '.......', '...o...', '.......', '.......', '.......'),
  },
  {
    id: 12, moves: 10, seed: 112, goals: [{ kind: 'stones' }], stars: [650, 1050],
    layout: plain('.......', '.......', '.......', '.o...o.', '.......', '.......', '.......', '.......'),
  },
  {
    id: 13, moves: 13, seed: 113, goals: [{ kind: 'stones' }, { kind: 'score', target: 600 }], stars: [950, 1200],
    layout: plain('.......', '.......', '..o.o..', '.......', '.......', '.......', '.......', '.......'),
  },
  {
    id: 14, moves: 17, seed: 114, goals: [{ kind: 'ice' }], stars: [1550, 1900],
    layout: plain('.......', '.#...#.', '.......', '...#...', '.......', '.#...#.', '.......', '#..#..#'),
  },
  {
    id: 15, moves: 10, seed: 115, goals: [{ kind: 'ice' }, { kind: 'stones' }], stars: [650, 900],
    layout: plain('.......', '.......', '...o...', '.......', '.......', '.......', '.##.##.', '.......'),
  },

  // 16–20: mixing goals
  { id: 16, moves: 19, seed: 116, goals: [{ kind: 'score', target: 1200 }], stars: [1800, 1950] },
  { id: 17, moves: 10, seed: 117, goals: [{ kind: 'longWords', minLength: 6, count: 1 }, { kind: 'score', target: 900 }], stars: [1200, 1350] },
  {
    id: 18, moves: 10, seed: 118, goals: [{ kind: 'ice' }], stars: [850, 1150],
    layout: plain('.......', '...#...', '..#.#..', '.#...#.', '..#.#..', '...#...', '.......', '.......'),
  },
  {
    id: 19, moves: 15, seed: 119, goals: [{ kind: 'stones' }], stars: [1250, 1700],
    layout: plain('.......', '.......', '.o.o.o.', '.......', '.......', '.......', '.......', '.......'),
  },
  {
    id: 20, moves: 8, seed: 120, goals: [{ kind: 'ice' }, { kind: 'longWords', minLength: 5, count: 2 }], stars: [700, 900],
    layout: plain('.......', '.......', '.......', '.......', '.......', '.......', '.#...#.', '.##.##.'),
  },

  // 21–25
  {
    id: 21, moves: 11, seed: 121, goals: [{ kind: 'stones' }, { kind: 'ice' }], stars: [850, 1150],
    layout: plain('.......', '.......', '.......', '..@.@..', '.......', '.......', '..#.#..', '.......'),
  },
  { id: 22, moves: 24, seed: 122, goals: [{ kind: 'score', target: 1600 }], stars: [2200, 2450] },
  {
    id: 23, moves: 10, seed: 123, goals: [{ kind: 'ice' }], stars: [600, 1150],
    layout: plain('.......', '.......', '.......', '.......', '.......', '#.....#', '#.....#', '.#####.'),
  },
  {
    id: 24, moves: 15, seed: 124, goals: [{ kind: 'stones' }], stars: [1150, 1450],
    layout: plain('.......', '.o...o.', '.......', '...o...', '.......', '.....o.', '.......', '.......'),
  },
  { id: 25, moves: 10, seed: 125, goals: [{ kind: 'longWords', minLength: 5, count: 4 }], stars: [1200, 1450] },

  // 26–30
  {
    id: 26, moves: 24, seed: 126, goals: [{ kind: 'ice' }, { kind: 'score', target: 1300 }], stars: [1950, 2150],
    layout: plain('.......', '.......', '.#####.', '.......', '.......', '.#####.', '.......', '..###..'),
  },
  {
    id: 27, moves: 13, seed: 127, goals: [{ kind: 'stones' }, { kind: 'longWords', minLength: 5, count: 2 }], stars: [1100, 2150],
    layout: plain('.......', '.......', '.o...o.', '.......', '...o...', '.......', '.......', '.......'),
  },
  {
    id: 28, moves: 13, seed: 128, goals: [{ kind: 'ice' }, { kind: 'stones' }], stars: [950, 1350],
    layout: plain('.......', '..o.o..', '.......', '.#...#.', '.##.##.', '.......', '...#...', '..#.#..'),
  },
  { id: 29, moves: 22, seed: 129, goals: [{ kind: 'score', target: 1700 }, { kind: 'longWords', minLength: 6, count: 1 }], stars: [2250, 2450] },
  {
    id: 30, moves: 24, seed: 130, goals: [{ kind: 'ice' }, { kind: 'stones' }, { kind: 'score', target: 1200 }], stars: [1900, 2350],
    layout: plain('.......', '.o.o.o.', '.......', '#.....#', '.#...#.', '..#.#..', '...#...', '##...##'),
  },
];

/** Levels 31–100 come from src/levels/design.ts (see the GENERATE note there). */
export const LEVELS: LevelDef[] = [...HAND_LEVELS, ...(generated as LevelDef[])];

export function getLevel(id: number): LevelDef | undefined {
  return LEVELS.find((l) => l.id === id);
}
