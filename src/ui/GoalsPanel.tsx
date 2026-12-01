import { StyleSheet, Text, View } from 'react-native';

import { type LevelDef, type Progress, goalLabel, goalStatus } from '@/engine';
import { colors } from './theme';

const ICONS = { score: '★', ice: '❄', stones: '🪨', longWords: '✎' } as const;

/** Moves left plus one chip per goal, e.g. "❄ Buz 3/8". */
export function GoalsPanel({ level, progress, movesLeft }: { level: LevelDef; progress: Progress; movesLeft: number }) {
  return (
    <View style={styles.row}>
      <View style={[styles.moves, movesLeft <= 3 && styles.movesLow]}>
        <Text style={styles.movesLabel}>HAMLE</Text>
        <Text style={styles.movesValue}>{movesLeft}</Text>
      </View>
      {!level.goals.some((g) => g.kind === 'score') && (
        <View style={styles.moves}>
          <Text style={styles.movesLabel}>PUAN</Text>
          <Text style={styles.movesValue}>{progress.score}</Text>
        </View>
      )}
      <View style={styles.goals}>
        {level.goals.map((goal, i) => {
          const s = goalStatus(level, goal, progress);
          return (
            <View key={i} style={[styles.chip, s.done && styles.chipDone]}>
              <Text style={styles.chipText}>
                {ICONS[goal.kind]} {goalLabel(goal)}
              </Text>
              <Text style={[styles.chipCount, s.done && { color: colors.valid }]}>
                {s.done ? '✓' : `${s.current}/${s.target}`}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', maxWidth: 460, paddingHorizontal: 16 },
  moves: { backgroundColor: colors.panel, borderRadius: 14, paddingVertical: 6, paddingHorizontal: 14, alignItems: 'center' },
  movesLow: { borderWidth: 2, borderColor: colors.invalid },
  movesLabel: { fontSize: 11, color: colors.muted, letterSpacing: 1 },
  movesValue: { fontSize: 26, fontWeight: '800', color: colors.text },
  goals: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.panel, borderRadius: 12, paddingVertical: 6, paddingHorizontal: 10 },
  chipDone: { opacity: 0.75 },
  chipText: { color: colors.text, fontSize: 14, fontWeight: '600' },
  chipCount: { color: colors.accent, fontSize: 14, fontWeight: '800' },
});
