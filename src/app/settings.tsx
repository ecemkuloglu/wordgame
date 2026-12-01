import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProgress } from '@/progress/store';
import { colors } from '@/ui/theme';

export default function SettingsScreen() {
  const haptics = useProgress((s) => s.settings.haptics);
  const setSetting = useProgress((s) => s.setSetting);
  const resetProgress = useProgress((s) => s.resetProgress);

  const confirmReset = () =>
    Alert.alert('İlerlemeyi sıfırla', 'Tüm yıldızların, açtığın bölümler ve jetonların silinecek. Bu geri alınamaz.', [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sıfırla', style: 'destructive', onPress: resetProgress },
    ]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Geri">
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Ayarlar</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.row}>
          <Text style={styles.label}>Titreşim</Text>
          <Switch
            value={haptics}
            onValueChange={(v) => setSetting('haptics', v)}
            trackColor={{ true: colors.valid }}
            accessibilityLabel="Titreşim"
          />
        </View>

        <Pressable onPress={confirmReset} style={styles.row} accessibilityRole="button">
          <Text style={[styles.label, { color: colors.invalid }]}>İlerlemeyi sıfırla</Text>
        </Pressable>

        <Text style={styles.section}>HAKKINDA</Text>
        <View style={styles.about}>
          <Text style={styles.aboutText}>
            Kelime listesi Zemberek NLP (Ahmet A. Akın, Mehmet D. Akın; Apache 2.0 lisansı) ve Hermit Dave&apos;in
            FrequencyWords projesinden (OpenSubtitles tabanlı; CC BY-SA 4.0) derlenmiştir. Oyunun kelime listesi CC BY-SA
            4.0 lisansıyla paylaşılır.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 4 },
  back: { fontSize: 40, color: colors.text, lineHeight: 42, width: 40 },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  content: { padding: 20, gap: 12, maxWidth: 520, width: '100%', alignSelf: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.panel,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  label: { color: colors.text, fontSize: 17, fontWeight: '600' },
  section: { color: colors.muted, fontSize: 13, letterSpacing: 2, marginTop: 20 },
  about: { backgroundColor: colors.panel, borderRadius: 16, padding: 18 },
  aboutText: { color: colors.muted, fontSize: 14, lineHeight: 21 },
});
