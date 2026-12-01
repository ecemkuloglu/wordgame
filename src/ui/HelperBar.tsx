import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EXTRA_MOVES, HELPER_COST, type Helper } from '@/progress/progress';
import { colors } from './theme';

const HELPERS: { key: Helper; icon: string; label: string }[] = [
  { key: 'shuffle', icon: '🔀', label: 'Karıştır' },
  { key: 'hint', icon: '💡', label: 'İpucu' },
  { key: 'extraMoves', icon: '➕', label: `${EXTRA_MOVES} hamle` },
];

/** The three paid helpers under the board. Buttons dim when the player can't afford them. */
export function HelperBar({ coins, disabled, onUse }: { coins: number; disabled: boolean; onUse: (h: Helper) => void }) {
  return (
    <View style={styles.row}>
      {HELPERS.map((h) => {
        const cost = HELPER_COST[h.key];
        const off = disabled || coins < cost;
        return (
          <Pressable
            key={h.key}
            disabled={off}
            onPress={() => onUse(h.key)}
            accessibilityRole="button"
            accessibilityLabel={`${h.label}, ${cost} jeton`}
            accessibilityState={{ disabled: off }}
            style={({ pressed }) => [styles.button, off && styles.off, pressed && { transform: [{ scale: 0.96 }] }]}>
            <Text style={styles.icon}>{h.icon}</Text>
            <Text style={styles.label}>{h.label}</Text>
            <Text style={styles.cost}>{cost} 🪙</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 460, paddingHorizontal: 16 },
  button: { flex: 1, backgroundColor: colors.panel, borderRadius: 14, paddingVertical: 8, alignItems: 'center' },
  off: { opacity: 0.4 },
  icon: { fontSize: 20 },
  label: { fontSize: 13, color: colors.text, fontWeight: '700', marginTop: 2 },
  cost: { fontSize: 12, color: colors.coin, fontWeight: '700' },
});
