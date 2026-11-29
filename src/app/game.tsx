import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BOARD_COLS, BOARD_ROWS } from '@/game/session';
import { useGameSession } from '@/game/useGameSession';
import { Board } from '@/ui/Board';
import { ScoreBox, WordBar, WordList } from '@/ui/Hud';
import { colors } from '@/ui/theme';

/** Endless practice board (Phase 3). Levels with goals come in Phase 4. */
export default function GameScreen() {
  const { session, word, wordValid, onDragTo, onRelease, restart } = useGameSession();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Space taken by the header, word bar, word list and gaps around the board.
  const CHROME = 210;
  const fitHeight = ((height - insets.top - insets.bottom - CHROME) * BOARD_COLS) / BOARD_ROWS;
  const boardWidth = Math.max(240, Math.min(width - 24, 460, fitHeight));

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Geri">
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <ScoreBox label="PUAN" value={session.score} />
        <ScoreBox label="KELİME" value={session.words.length} />
        <Pressable onPress={restart} hitSlop={12} accessibilityLabel="Yeni tahta">
          <Text style={styles.restart}>↻</Text>
        </Pressable>
      </View>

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center' },
  play: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingBottom: 24 },
  header: { width: '100%', maxWidth: 460, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8 },
  back: { fontSize: 40, color: colors.text, lineHeight: 42 },
  restart: { fontSize: 30, color: colors.text },
});
