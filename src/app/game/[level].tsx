import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { type LevelDef, levelSize } from '@/engine';
import { useGameSession } from '@/game/useGameSession';
import { LEVELS, getLevel } from '@/levels/levels';
import { Board } from '@/ui/Board';
import { EndOverlay } from '@/ui/EndOverlay';
import { GoalsPanel } from '@/ui/GoalsPanel';
import { ScoreBox, WordBar, WordList } from '@/ui/Hud';
import { colors } from '@/ui/theme';

export default function LevelScreen() {
  const { level: param } = useLocalSearchParams<{ level: string }>();
  const level = getLevel(Number(param));
  if (!level) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={styles.missing}>Bölüm bulunamadı</Text>
      </SafeAreaView>
    );
  }
  // key: a fresh game whenever the level changes.
  return <Game key={level.id} level={level} />;
}

function Game({ level }: { level: LevelDef }) {
  const { session, word, wordValid, onDragTo, onRelease, restart } = useGameSession(level);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { rows, cols } = levelSize(level);
  // Space taken by the header, goals, word bar, word list and gaps around the board.
  const CHROME = 280;
  const fitHeight = ((height - insets.top - insets.bottom - CHROME) * cols) / rows;
  const boardWidth = Math.max(240, Math.min(width - 24, 460, fitHeight));
  const hasNext = level.id < LEVELS.length;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Geri">
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.levelTitle}>Bölüm {level.id}</Text>
        <ScoreBox label="PUAN" value={session.progress.score} />
      </View>

      <GoalsPanel level={level} progress={session.progress} movesLeft={session.movesLeft} />

      <View style={styles.play}>
        <WordBar word={word} valid={wordValid} feedback={session.feedback} feedbackId={session.feedbackId} />
        <Board
          grid={session.grid}
          path={session.path}
          pathValid={wordValid}
          width={boardWidth}
          onDragTo={onDragTo}
          onRelease={onRelease}
        />
        <WordList words={session.words} />
      </View>

      <EndOverlay
        session={session}
        hasNext={hasNext}
        onNext={() => router.replace({ pathname: '/game/[level]', params: { level: String(level.id + 1) } })}
        onRetry={restart}
        onHome={() => router.dismissTo('/')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center' },
  play: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingBottom: 16 },
  header: { width: '100%', maxWidth: 460, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 4, paddingBottom: 8 },
  back: { fontSize: 40, color: colors.text, lineHeight: 42, width: 40 },
  levelTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  missing: { color: colors.text, fontSize: 18, marginTop: 40 },
});
