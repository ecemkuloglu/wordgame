import { StyleSheet, View } from 'react-native';

import type { Pos } from '@/engine';
import { type BoardLayout, cellCenter } from '@/game/hitTest';

interface Props {
  layout: BoardLayout;
  path: Pos[];
  color: string;
}

/** Thick line through the centres of the selected tiles, drawn as rotated bars. */
export function PathLine({ layout, path, color }: Props) {
  const thickness = Math.max(6, layout.tile * 0.18);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {path.slice(1).map((p, i) => {
        const a = cellCenter(layout, path[i]);
        const b = cellCenter(layout, p);
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        return (
          <View
            key={`${path[i].r},${path[i].c}-${p.r},${p.c}`}
            style={{
              position: 'absolute',
              left: (a.x + b.x) / 2 - len / 2,
              top: (a.y + b.y) / 2 - thickness / 2,
              width: len,
              height: thickness,
              borderRadius: thickness / 2,
              backgroundColor: color,
              opacity: 0.75,
              transform: [{ rotate: `${angle}rad` }],
            }}
          />
        );
      })}
    </View>
  );
}
