import { StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>KELİME</Text>
      <Text style={styles.subtitle}>Yakında</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#1d1b2e' },
  title: { fontSize: 48, fontWeight: '800', color: '#f5e9d0', letterSpacing: 6 },
  subtitle: { fontSize: 18, color: '#b8b2d6', marginTop: 8 },
});
