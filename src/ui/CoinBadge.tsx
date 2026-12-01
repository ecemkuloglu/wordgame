import { StyleSheet, Text, View } from 'react-native';

import { colors } from './theme';

export function CoinBadge({ coins }: { coins: number }) {
  return (
    <View style={styles.badge} accessibilityLabel={`${coins} jeton`}>
      <Text style={styles.text}>🪙 {coins}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { backgroundColor: colors.panel, borderRadius: 14, paddingVertical: 6, paddingHorizontal: 12 },
  text: { color: colors.coin, fontSize: 16, fontWeight: '800' },
});
