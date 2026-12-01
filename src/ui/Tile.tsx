import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomOut, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { LETTER_POINTS, type Tile as TileData } from '@/engine';
import { colors } from './theme';

export type TileState = 'idle' | 'selected' | 'valid' | 'hint';

interface Props {
  tile: TileData;
  x: number;
  y: number;
  /** Where a newly created tile starts falling from (above the board). */
  fromY: number;
  size: number;
  state: TileState;
}

const SPRING = { damping: 16, stiffness: 180, mass: 0.8 };

export function Tile({ tile, x, y, fromY, size, state }: Props) {
  const top = useSharedValue(fromY);

  useEffect(() => {
    top.value = withSpring(y, SPRING);
  }, [y, top]);

  // Animate `top` (not a transform) so the ZoomOut exit animation can own `transform`.
  const style = useAnimatedStyle(() => ({ top: top.value }));

  if (tile.kind === 'stone') {
    return (
      <Animated.View exiting={ZoomOut.duration(220)} pointerEvents="none" style={[styles.wrap, { left: x, width: size, height: size }, style]}>
        <View style={[styles.face, styles.stone, { borderRadius: size * 0.45 }]}>
          <Text style={{ fontSize: size * 0.42 }}>🪨</Text>
        </View>
      </Animated.View>
    );
  }

  const bg = { valid: colors.valid, selected: colors.selected, hint: colors.hint, idle: colors.tile }[state];
  const badge = tile.special === 'bomb' ? '✸' : tile.special === 'row' ? '⇔' : null;
  const ring = tile.special === 'bomb' ? colors.bomb : tile.special === 'row' ? colors.row : 'transparent';

  return (
    <Animated.View
      exiting={ZoomOut.duration(160)}
      pointerEvents="none"
      style={[styles.wrap, { left: x, width: size, height: size }, style]}>
      <View style={[styles.face, { backgroundColor: bg, borderColor: ring, borderRadius: size * 0.22 }]}>
        <Text style={[styles.letter, { fontSize: size * 0.5 }]}>{tile.letter}</Text>
        <Text style={[styles.points, { fontSize: size * 0.2 }]}>{LETTER_POINTS[tile.letter]}</Text>
        {badge && <Text style={[styles.badge, { fontSize: size * 0.26, color: ring }]}>{badge}</Text>}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute' },
  face: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderBottomWidth: 5,
    borderBottomColor: colors.tileShadow,
  },
  letter: { fontWeight: '800', color: colors.tileText },
  stone: { backgroundColor: colors.stone, borderColor: colors.stoneDark, borderBottomColor: colors.stoneDark },
  points: { position: 'absolute', right: '10%', bottom: '4%', fontWeight: '700', color: colors.tileText, opacity: 0.55 },
  badge: { position: 'absolute', left: '8%', top: '2%', fontWeight: '900' },
});
