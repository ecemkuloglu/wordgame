import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import { toTrLower } from '@/engine';
import type { Feedback } from '@/game/session';
import { colors } from './theme';

const REASONS: Record<string, string> = {
  'not-a-word': 'sözlükte yok',
  'too-short': 'en az 3 harf',
  'invalid-path': 'geçersiz yol',
};

export function feedbackText(f: Feedback): string {
  if (f.kind === 'scored') return `${f.word} +${f.score}${f.shuffled ? ' · tahta karıştırıldı' : ''}`;
  return `${f.word} · ${REASONS[f.reason]}`;
}

/** The word being dragged, or the result of the last word (fades out). */
export function WordBar({
  word,
  valid,
  feedback,
  feedbackId,
  hintWord,
}: {
  word: string;
  valid: boolean;
  feedback?: Feedback;
  feedbackId: number;
  hintWord?: string;
}) {
  const opacity = useSharedValue(0);
  useEffect(() => {
    if (feedbackId === 0) return;
    opacity.value = withSequence(withTiming(1, { duration: 80 }), withTiming(1, { duration: 900 }), withTiming(0, { duration: 400 }));
  }, [feedbackId, opacity]);
  const fbStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={styles.bar}>
      {word ? (
        <Text style={[styles.word, { color: valid ? colors.valid : colors.text }]}>{word}</Text>
      ) : hintWord ? (
        <Text style={[styles.word, { color: colors.hint }]}>💡 {hintWord}</Text>
      ) : feedback ? (
        <Animated.Text style={[styles.feedback, { color: feedback.kind === 'scored' ? colors.valid : colors.invalid }, fbStyle]}>
          {feedbackText(feedback)}
        </Animated.Text>
      ) : (
        <Text style={styles.hint}>Harfleri sürükleyerek kelime yap</Text>
      )}
    </View>
  );
}

export function ScoreBox({ label, value }: { label: string; value: number | string }) {
  return (
    <View style={styles.scoreBox}>
      <Text style={styles.scoreLabel}>{label}</Text>
      <Text style={styles.scoreValue}>{value}</Text>
    </View>
  );
}

export function WordList({ words }: { words: { word: string; score: number }[] }) {
  return (
    <Text style={styles.list} numberOfLines={2}>
      {words.slice(0, 12).map((w) => toTrLower(w.word)).join(' · ')}
    </Text>
  );
}

const styles = StyleSheet.create({
  bar: { height: 48, alignItems: 'center', justifyContent: 'center' },
  word: { fontSize: 30, fontWeight: '800', letterSpacing: 3 },
  feedback: { fontSize: 20, fontWeight: '700' },
  hint: { fontSize: 16, color: colors.muted },
  scoreBox: { alignItems: 'center', minWidth: 80 },
  scoreLabel: { fontSize: 12, color: colors.muted, letterSpacing: 1 },
  scoreValue: { fontSize: 24, fontWeight: '800', color: colors.text },
  list: { color: colors.muted, fontSize: 14, textAlign: 'center', paddingHorizontal: 16, minHeight: 40 },
});
