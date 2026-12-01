import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import type { Session } from '@/game/session';
import { colors } from './theme';

interface Props {
  session: Session;
  hasNext: boolean;
  coinsEarned: number;
  /** Offer to continue a lost level with extra moves, if affordable. */
  extraMoves?: { count: number; cost: number; canAfford: boolean; onBuy: () => void };
  onNext: () => void;
  onRetry: () => void;
  onHome: () => void;
}

/** Win / lose card shown over the board when a level ends. */
export function EndOverlay({ session, hasNext, coinsEarned, extraMoves, onNext, onRetry, onHome }: Props) {
  if (session.status === 'playing') return null;
  const won = session.status === 'won';
  const stars = session.result?.stars ?? 0;

  return (
    <Animated.View entering={FadeIn.duration(250)} style={styles.backdrop}>
      <Animated.View entering={ZoomIn.delay(150).springify()} style={styles.card}>
        <Text style={styles.title}>{won ? 'Tebrikler!' : 'Hamleler bitti'}</Text>
        <Text style={styles.subtitle}>Bölüm {session.level.id}</Text>
        {won ? (
          <>
            <Text style={styles.stars} accessibilityLabel={`${stars} yıldız`}>
              {[1, 2, 3].map((i) => (i <= stars ? '★' : '☆')).join(' ')}
            </Text>
            <Text style={styles.score}>{session.result!.finalScore} puan</Text>
            {session.movesLeft > 0 && <Text style={styles.bonus}>Kalan hamle bonusu dahil</Text>}
            {coinsEarned > 0 && <Text style={styles.coins}>+{coinsEarned} 🪙</Text>}
          </>
        ) : (
          <Text style={styles.lostText}>Hedeflere ulaşamadın. Bir daha dene!</Text>
        )}
        <View style={styles.buttons}>
          {won && hasNext && <Button label="Sonraki bölüm" primary onPress={onNext} />}
          {!won && extraMoves && (
            <Button
              label={`+${extraMoves.count} hamle · ${extraMoves.cost} 🪙`}
              primary
              disabled={!extraMoves.canAfford}
              onPress={extraMoves.onBuy}
            />
          )}
          <Button label={won ? 'Tekrar oyna' : 'Tekrar dene'} onPress={onRetry} />
          <Button label="Ana menü" onPress={onHome} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

function Button({ label, primary, disabled, onPress }: { label: string; primary?: boolean; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.button, primary && styles.primary, (pressed || disabled) && { opacity: disabled ? 0.4 : 0.8 }]}>
      <Text style={[styles.buttonText, primary && styles.primaryText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(10, 8, 20, 0.7)', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: colors.panel, borderRadius: 24, padding: 28, width: '84%', maxWidth: 380, alignItems: 'center', gap: 8 },
  title: { fontSize: 30, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 15, color: colors.muted },
  stars: { fontSize: 44, color: colors.accent, letterSpacing: 4, marginVertical: 8 },
  score: { fontSize: 22, fontWeight: '700', color: colors.text },
  bonus: { fontSize: 13, color: colors.muted },
  coins: { fontSize: 20, fontWeight: '800', color: colors.coin, marginTop: 4 },
  lostText: { fontSize: 16, color: colors.muted, textAlign: 'center', marginVertical: 12 },
  buttons: { alignSelf: 'stretch', gap: 10, marginTop: 16 },
  button: { paddingVertical: 14, borderRadius: 16, alignItems: 'center', backgroundColor: colors.bg },
  primary: { backgroundColor: colors.accent },
  buttonText: { fontSize: 17, fontWeight: '700', color: colors.text },
  primaryText: { color: colors.tileText },
});
