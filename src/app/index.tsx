import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/ui/theme';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>KELİME</Text>
      <Text style={styles.subtitle}>Harfleri birleştir, tahtayı temizle</Text>
      <Pressable
        onPress={() => router.push('/game')}
        style={({ pressed }) => [styles.play, pressed && { transform: [{ scale: 0.97 }] }]}
        accessibilityRole="button">
        <Text style={styles.playText}>OYNA</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, gap: 8 },
  title: { fontSize: 52, fontWeight: '800', color: colors.text, letterSpacing: 6 },
  subtitle: { fontSize: 16, color: colors.muted, marginBottom: 32 },
  play: { backgroundColor: colors.accent, paddingHorizontal: 56, paddingVertical: 16, borderRadius: 28 },
  playText: { fontSize: 22, fontWeight: '800', color: colors.tileText, letterSpacing: 3 },
});
