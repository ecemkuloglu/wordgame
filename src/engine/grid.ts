import { LETTER_WEIGHTS, type Letter } from './alphabet';
import { type Rng, shuffleInPlace, weightedPick } from './rng';

export type Special = 'bomb' | 'row';

export interface Tile {
  /** Stable id so the UI can animate a tile as it falls. */
  id: number;
  letter: Letter;
  special?: Special;
}

export interface Pos {
  r: number;
  c: number;
}

/** Row 0 is the top. A null cell is an empty hole waiting for gravity/refill. */
export interface Grid {
  rows: number;
  cols: number;
  cells: (Tile | null)[][];
}

/** Makes new tiles with unique ids and weighted random letters. */
export class TileFactory {
  private nextId = 1;
  constructor(private rng: Rng) {}

  make(letter?: Letter): Tile {
    return { id: this.nextId++, letter: letter ?? weightedPick(this.rng, LETTER_WEIGHTS) };
  }

  get random(): Rng {
    return this.rng;
  }
}

export function createGrid(rows: number, cols: number, factory: TileFactory): Grid {
  const cells = Array.from({ length: rows }, () => Array.from({ length: cols }, () => factory.make()));
  return { rows, cols, cells };
}

/** Build a grid from strings, e.g. ['KİT', 'APL']. Handy for tests and handcrafted levels. */
export function gridFromRows(rowsText: string[], factory: TileFactory): Grid {
  const cells = rowsText.map((line) => [...line].map((ch) => factory.make(ch as Letter)));
  return { rows: cells.length, cols: cells[0]?.length ?? 0, cells };
}

export function cloneGrid(g: Grid): Grid {
  return { rows: g.rows, cols: g.cols, cells: g.cells.map((row) => row.slice()) };
}

export function inBounds(g: Grid, p: Pos): boolean {
  return p.r >= 0 && p.r < g.rows && p.c >= 0 && p.c < g.cols;
}

export function tileAt(g: Grid, p: Pos): Tile | null {
  return inBounds(g, p) ? g.cells[p.r][p.c] : null;
}

export function posKey(p: Pos): string {
  return `${p.r},${p.c}`;
}

export function clearCells(g: Grid, positions: Iterable<Pos>): Grid {
  const out = cloneGrid(g);
  for (const p of positions) if (inBounds(out, p)) out.cells[p.r][p.c] = null;
  return out;
}

/** Tiles drop straight down into holes, keeping their order within a column. */
export function applyGravity(g: Grid): Grid {
  const out = cloneGrid(g);
  for (let c = 0; c < out.cols; c++) {
    let write = out.rows - 1;
    for (let r = out.rows - 1; r >= 0; r--) {
      const t = out.cells[r][c];
      if (t) {
        out.cells[r][c] = null;
        out.cells[write][c] = t;
        write--;
      }
    }
  }
  return out;
}

/** Fill every empty cell with a new tile (after gravity these are at the top). */
export function refill(g: Grid, factory: TileFactory): Grid {
  const out = cloneGrid(g);
  for (let r = 0; r < out.rows; r++) {
    for (let c = 0; c < out.cols; c++) {
      if (!out.cells[r][c]) out.cells[r][c] = factory.make();
    }
  }
  return out;
}

/** Randomly rearrange the existing tiles (used when the board has no words). */
export function shuffleGrid(g: Grid, rng: Rng): Grid {
  const tiles = g.cells.flat().filter((t): t is Tile => t !== null);
  shuffleInPlace(rng, tiles);
  const out = cloneGrid(g);
  let i = 0;
  for (let r = 0; r < out.rows; r++) {
    for (let c = 0; c < out.cols; c++) {
      if (out.cells[r][c]) out.cells[r][c] = tiles[i++];
    }
  }
  return out;
}
