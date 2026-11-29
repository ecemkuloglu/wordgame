import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LEVELS } from '@/levels/levels';
import { colors } from '@/ui/theme';

/** Title, play button and a simple level list (saved progress and a map come in Phase 5). */
export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>KELİME</Text>
        <Text style={styles.subtitle}>Harfleri birleştir, tahtayı temizle</Text>
        <Pressable
          onPress={() => router.push({ pathname: '/game/[level]', params: { level: '1' } })}
          style={({ pressed }) => [styles.play, pressed && { transform: [{ scale: 0.97 }] }]}
          accessibilityRole="button">
          <Text style={styles.playText}>OYNA</Text>
        </Pressable>

        <Text style={styles.section}>BÖLÜMLER</Text>
        <View style={styles.grid}>
          {LEVELS.map((l) => (
            <Pressable
              key={l.id}
              onPress={() => router.push({ pathname: '/game/[level]', params: { level: String(l.id) } })}
              accessibilityRole="button"
              accessibilityLabel={`Bölüm ${l.id}`}
              style={({ pressed }) => [styles.level, pressed && { opacity: 0.7 }]}>
              <Text style={styles.levelText}>{l.id}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { alignItems: 'center', paddingTop: 60, paddingBottom: 40, gap: 8 },
  title: { fontSize: 52, fontWeight: '800', color: colors.text, letterSpacing: 6 },
  subtitle: { fontSize: 16, color: colors.muted, marginBottom: 24 },
  play: { backgroundColor: colors.accent, paddingHorizontal: 56, paddingVertical: 16, borderRadius: 28 },
  playText: { fontSize: 22, fontWeight: '800', color: colors.tileText, letterSpacing: 3 },
  section: { fontSize: 13, color: colors.muted, letterSpacing: 2, marginTop: 40, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, maxWidth: 360 },
  level: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.panel, alignItems: 'center', justifyContent: 'center' },
  levelText: { fontSize: 20, fontWeight: '800', color: colors.text },
});
