import { type Grid, TileFactory, createGrid } from './grid';
import { createRng } from './rng';

export type Goal =
  | { kind: 'score'; target: number }
  /** Break every ice cell on the board. */
  | { kind: 'ice' }
  /** Bring every stone down to the bottom row. */
  | { kind: 'stones' }
  /** Make `count` words of at least `minLength` letters. */
  | { kind: 'longWords'; minLength: number; count: number };

export interface LevelDef {
  id: number;
  /** Words allowed (only accepted words use a move). */
  moves: number;
  goals: Goal[];
  /** Fixed seed so a level always starts with the same board. */
  seed: number;
  /**
   * Optional board layout, one string per row, top first:
   * '.' plain tile, '#' tile on ice, 'o' stone, '@' stone on ice.
   * Without a layout the board is 8×7 plain tiles.
   */
  layout?: string[];
  /** Final scores for 2 and 3 stars (winning gives at least 1). */
  stars: [number, number];
}

export const DEFAULT_ROWS = 8;
export const DEFAULT_COLS = 7;

export function levelSize(def: LevelDef): { rows: number; cols: number } {
  return def.layout ? { rows: def.layout.length, cols: def.layout[0].length } : { rows: DEFAULT_ROWS, cols: DEFAULT_COLS };
}

/** Build the starting board for a level (before the "no dead board" check). */
export function createLevelGrid(def: LevelDef, factory: TileFactory): Grid {
  const { rows, cols } = levelSize(def);
  const g = createGrid(rows, cols, factory);
  if (!def.layout) return g;
  g.ice = def.layout.map((line) => [...line].map((ch) => ch === '#' || ch === '@'));
  def.layout.forEach((line, r) =>
    [...line].forEach((ch, c) => {
      if (ch === 'o' || ch === '@') g.cells[r][c] = factory.makeStone();
    }),
  );
  return g;
}

export function levelFactory(def: LevelDef): TileFactory {
  return new TileFactory(createRng(def.seed));
}

export function countStones(def: LevelDef): number {
  return def.layout?.join('').split('').filter((ch) => ch === 'o' || ch === '@').length ?? 0;
}

export function countLevelIce(def: LevelDef): number {
  return def.layout?.join('').split('').filter((ch) => ch === '#' || ch === '@').length ?? 0;
}
