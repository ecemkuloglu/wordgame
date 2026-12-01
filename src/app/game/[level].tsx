import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { type LevelDef, levelSize, wordFromPath } from '@/engine';
import { useGameSession } from '@/game/useGameSession';
import { LEVELS, getLevel } from '@/levels/levels';
import { EXTRA_MOVES, HELPER_COST, isUnlocked } from '@/progress/progress';
import { useProgress, useProgressLoaded } from '@/progress/store';
import { Board } from '@/ui/Board';
import { CoinBadge } from '@/ui/CoinBadge';
import { EndOverlay } from '@/ui/EndOverlay';
import { GoalsPanel } from '@/ui/GoalsPanel';
import { HelperBar } from '@/ui/HelperBar';
import { WordBar, WordList } from '@/ui/Hud';
import { colors } from '@/ui/theme';

export default function LevelScreen() {
  const { level: param } = useLocalSearchParams<{ level: string }>();
  const loaded = useProgressLoaded();
  const progress = useProgress();
  const level = getLevel(Number(param));

  if (!loaded) return <SafeAreaView style={styles.screen} />;
  if (!level || !isUnlocked(progress, level.id, LEVELS.length)) {
    return (
      <SafeAreaView style={styles.screen}>
        <Text style={styles.missing}>{level ? '🔒 Bu bölüm henüz kilitli' : 'Bölüm bulunamadı'}</Text>
        <Pressable onPress={() => router.back()} style={styles.backButton} accessibilityRole="button">
          <Text style={styles.backButtonText}>Geri dön</Text>
        </Pressable>
      </SafeAreaView>
    );
  }
  // key: a fresh game whenever the level changes.
  return <Game key={level.id} level={level} />;
}

function Game({ level }: { level: LevelDef }) {
  const { session, word, wordValid, coinsEarned, onDragTo, onRelease, applyHelper, restart } = useGameSession(level);
  const coins = useProgress((s) => s.coins);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { rows, cols } = levelSize(level);
  // Space taken by the header, goals, word bar, helpers, word list and gaps around the board.
  const CHROME = 350;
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
        <CoinBadge coins={coins} />
      </View>

      <GoalsPanel level={level} progress={session.progress} movesLeft={session.movesLeft} />

      <View style={styles.play}>
        <WordBar
          word={word}
          valid={wordValid}
          feedback={session.feedback}
          feedbackId={session.feedbackId}
          hintWord={session.hint ? wordFromPath(session.grid, session.hint) : undefined}
        />
        <Board
          grid={session.grid}
          path={session.path}
          pathValid={wordValid}
          hint={session.hint}
          width={boardWidth}
          onDragTo={onDragTo}
          onRelease={onRelease}
        />
        <WordList words={session.words} />
      </View>

      <HelperBar coins={coins} disabled={session.status !== 'playing'} onUse={applyHelper} />

      <EndOverlay
        session={session}
        hasNext={hasNext}
        coinsEarned={coinsEarned}
        extraMoves={{
          count: EXTRA_MOVES,
          cost: HELPER_COST.extraMoves,
          canAfford: coins >= HELPER_COST.extraMoves,
          onBuy: () => applyHelper('extraMoves'),
        }}
        onNext={() => router.replace({ pathname: '/game/[level]', params: { level: String(level.id + 1) } })}
        onRetry={restart}
        onHome={() => router.dismissTo('/')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', paddingBottom: 8 },
  play: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingBottom: 8 },
  header: {
    width: '100%',
    maxWidth: 460,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 8,
  },
  back: { fontSize: 40, color: colors.text, lineHeight: 42, width: 40 },
  levelTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  missing: { color: colors.text, fontSize: 18, marginTop: 80 },
  backButton: { marginTop: 24, backgroundColor: colors.accent, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 28 },
  backButtonText: { color: colors.tileText, fontSize: 17, fontWeight: '700' },
});
