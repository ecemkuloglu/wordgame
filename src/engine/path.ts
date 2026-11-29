import { type Grid, type Pos, inBounds, isLetterTile, tileAt } from './grid';

/** Neighbours in all 8 directions; a tile is not its own neighbour. */
export function isAdjacent(a: Pos, b: Pos): boolean {
  const dr = Math.abs(a.r - b.r);
  const dc = Math.abs(a.c - b.c);
  return (dr !== 0 || dc !== 0) && dr <= 1 && dc <= 1;
}

const samePos = (a: Pos, b: Pos) => a.r === b.r && a.c === b.c;

export function pathContains(path: Pos[], p: Pos): boolean {
  return path.some((q) => samePos(q, p));
}

/** Can the drag continue onto `p`? Must be on the board, filled, adjacent to the end, and unused. */
export function canExtend(g: Grid, path: Pos[], p: Pos): boolean {
  if (!inBounds(g, p) || !isLetterTile(tileAt(g, p))) return false;
  if (path.length === 0) return true;
  return isAdjacent(path[path.length - 1], p) && !pathContains(path, p);
}

/**
 * Apply a drag step the way players expect: moving back onto the
 * previous tile undoes the last step; otherwise extend if allowed.
 */
export function stepPath(g: Grid, path: Pos[], p: Pos): Pos[] {
  if (path.length >= 2 && samePos(path[path.length - 2], p)) return path.slice(0, -1);
  return canExtend(g, path, p) ? [...path, p] : path;
}

export function isValidPath(g: Grid, path: Pos[]): boolean {
  const seen: Pos[] = [];
  for (const p of path) {
    if (!canExtend(g, seen, p)) return false;
    seen.push(p);
  }
  return path.length > 0;
}

export function wordFromPath(g: Grid, path: Pos[]): string {
  return path.map((p) => tileAt(g, p)?.letter ?? '').join('');
}
