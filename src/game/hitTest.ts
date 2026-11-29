import type { Pos } from '@/engine';

export interface BoardLayout {
  rows: number;
  cols: number;
  /** Tile size in points. */
  tile: number;
  /** Space between tiles in points. */
  gap: number;
}

export const stride = (l: BoardLayout) => l.tile + l.gap;

/** Top-left corner of a cell, in board coordinates. */
export function cellOrigin(l: BoardLayout, p: Pos): { x: number; y: number } {
  return { x: p.c * stride(l), y: p.r * stride(l) };
}

export function cellCenter(l: BoardLayout, p: Pos): { x: number; y: number } {
  const o = cellOrigin(l, p);
  return { x: o.x + l.tile / 2, y: o.y + l.tile / 2 };
}

/**
 * Which cell is under the finger? Only the inner circle of a tile counts
 * (radius = hitRatio × tile), so a diagonal swipe doesn't clip the
 * neighbouring tiles at the corners.
 */
export function cellAt(l: BoardLayout, x: number, y: number, hitRatio = 0.45): Pos | null {
  const c = Math.floor(x / stride(l));
  const r = Math.floor(y / stride(l));
  if (r < 0 || r >= l.rows || c < 0 || c >= l.cols) return null;
  const center = cellCenter(l, { r, c });
  const dist = Math.hypot(x - center.x, y - center.y);
  return dist <= l.tile * hitRatio ? { r, c } : null;
}
