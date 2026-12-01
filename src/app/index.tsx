import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LEVELS } from '@/levels/levels';
import { highestUnlocked, totalStars } from '@/progress/progress';
import { useProgress, useProgressLoaded } from '@/progress/store';
import { CoinBadge } from '@/ui/CoinBadge';
import { colors } from '@/ui/theme';

export default function HomeScreen() {
  const loaded = useProgressLoaded();
  const progress = useProgress();
  const next = highestUnlocked(progress, LEVELS.length);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.top}>
        <CoinBadge coins={progress.coins} />
        <Pressable onPress={() => router.push('/settings')} hitSlop={12} accessibilityLabel="Ayarlar">
          <Text style={styles.gear}>⚙︎</Text>
        </Pressable>
      </View>

      <View style={styles.center}>
        <Text style={styles.title}>KELİME</Text>
        <Text style={styles.subtitle}>Harfleri birleştir, tahtayı temizle</Text>
        {loaded && (
          <>
            <Pressable
              onPress={() => router.push({ pathname: '/game/[level]', params: { level: String(next) } })}
              style={({ pressed }) => [styles.play, pressed && { transform: [{ scale: 0.97 }] }]}
              accessibilityRole="button"
              accessibilityLabel={`Oyna, bölüm ${next}`}>
              <Text style={styles.playText}>OYNA</Text>
              <Text style={styles.playLevel}>Bölüm {next}</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/map')} style={styles.secondary} accessibilityRole="button">
              <Text style={styles.secondaryText}>
                Bölümler · ★ {totalStars(progress)}/{LEVELS.length * 3}
              </Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8 },
  gear: { fontSize: 30, color: colors.text },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingBottom: 60 },
  title: { fontSize: 52, fontWeight: '800', color: colors.text, letterSpacing: 6 },
  subtitle: { fontSize: 16, color: colors.muted, marginBottom: 32 },
  play: { backgroundColor: colors.accent, paddingHorizontal: 56, paddingVertical: 14, borderRadius: 28, alignItems: 'center' },
  playText: { fontSize: 22, fontWeight: '800', color: colors.tileText, letterSpacing: 3 },
  playLevel: { fontSize: 13, fontWeight: '700', color: colors.tileText, opacity: 0.7 },
  secondary: { marginTop: 16, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 20, backgroundColor: colors.panel },
  secondaryText: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
