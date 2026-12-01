import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { FadeOut } from 'react-native-reanimated';

import { type Grid, type Pos, posKey } from '@/engine';
import { type BoardLayout, cellAt, cellOrigin, stride } from '@/game/hitTest';
import { PathLine } from './PathLine';
import { Tile, type TileState } from './Tile';
import { colors } from './theme';

interface Props {
  grid: Grid;
  path: Pos[];
  pathValid: boolean;
  /** Highlighted hint word, shown while the player isn't dragging. */
  hint?: Pos[];
  width: number;
  onDragTo: (pos: Pos) => void;
  onRelease: () => void;
}

const GAP_RATIO = 0.12;
const PADDING = 8;

export function Board({ grid, path, pathValid, hint, width, onDragTo, onRelease }: Props) {
  const inner = width - PADDING * 2;
  const tile = inner / (grid.cols + (grid.cols - 1) * GAP_RATIO);
  const layout: BoardLayout = { rows: grid.rows, cols: grid.cols, tile, gap: tile * GAP_RATIO };
  const height = grid.rows * stride(layout) - layout.gap;

  // New tiles start one board-height above their spot and fall in (on the first render this is the intro cascade).
  const fallFrom = height + PADDING;

  const last = useRef<string | null>(null);
  const handle = (x: number, y: number) => {
    const p = cellAt(layout, x - PADDING, y - PADDING);
    if (!p) return;
    const k = posKey(p);
    if (k === last.current) return;
    last.current = k;
    onDragTo(p);
  };

  const pan = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    onBegin: (e) => handle(e.x, e.y),
    onUpdate: (e) => handle(e.x, e.y),
    onFinalize: () => {
      last.current = null;
      onRelease();
    },
  });

  const showHint = path.length === 0 && !!hint;
  const shown = showHint ? hint : path;
  const selected = new Set(shown.map(posKey));
  const state: TileState = showHint ? 'hint' : pathValid ? 'valid' : 'selected';
  const lineColor = showHint ? colors.hint : pathValid ? colors.valid : colors.selected;

  return (
    <GestureDetector gesture={pan}>
      <View style={[styles.board, { width, height: height + PADDING * 2, padding: PADDING }]}>
        <View style={{ flex: 1 }}>
          {grid.cells.flatMap((row, r) =>
            row.map((t, c) => {
              if (!t) return null;
              const o = cellOrigin(layout, { r, c });
              return (
                <Tile
                  key={t.id}
                  tile={t}
                  x={o.x}
                  y={o.y}
                  fromY={o.y - fallFrom}
                  size={layout.tile}
                  state={selected.has(posKey({ r, c })) ? state : 'idle'}
                />
              );
            }),
          )}
          {grid.ice?.flatMap((row, r) =>
            row.map((iced, c) => {
              if (!iced) return null;
              const o = cellOrigin(layout, { r, c });
              return (
                <Animated.View
                  key={`ice-${r}-${c}`}
                  exiting={FadeOut.duration(250)}
                  pointerEvents="none"
                  style={[styles.ice, { left: o.x - 2, top: o.y - 2, width: layout.tile + 4, height: layout.tile + 4, borderRadius: layout.tile * 0.24 }]}
                />
              );
            }),
          )}
          <PathLine layout={layout} path={shown} color={lineColor} />
        </View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  board: { backgroundColor: colors.panel, borderRadius: 18, overflow: 'hidden' },
  ice: { position: 'absolute', backgroundColor: colors.ice, borderWidth: 2, borderColor: colors.iceEdge },
});
