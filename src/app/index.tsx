import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '@/components/game-styles';

const games = [
  { title: 'Bé đi tìm', icon: '🔎', color: '#f9d9aa', route: '/find' },
  { title: 'Âm thanh bí ẩn', icon: '👂', color: '#c9e6f5', route: '/mystery' },
  { title: 'Biến hình thành động vật', icon: '🐘', color: '#d8e8c4', route: '/animals' },
  { title: 'Sao biển đi dạo', icon: '🐚', color: '#aee4da', route: '/sao-bien' },
] as const;

export default function GameMenu() {
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.center}>
        <Text style={styles.title}>Bé chơi gì nè?</Text>
        <View style={styles.row}>
          {games.map(game => (
            <Pressable
              key={game.route}
              accessibilityRole="button"
              accessibilityLabel={game.title}
              onPress={() => router.push(game.route)}
              style={({ pressed }) => [
                styles.card, local.tile, { backgroundColor: game.color, opacity: pressed ? 0.75 : 1 },
              ]}>
              <Text style={local.icon}>{game.icon}</Text>
              <Text style={local.name}>{game.title}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        style={styles.parent}
        delayLongPress={1500}
        onLongPress={() => router.push('/parents')}>
        <Text style={styles.hint}>Nhấn giữ 1,5 giây để vô Góc ba mẹ</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  tile: { width: 236, maxWidth: '100%', minHeight: 235, padding: 20, gap: 16 },
  icon: { fontSize: 95 },
  name: { fontSize: 25, fontWeight: '700', minHeight: 62, textAlign: 'center', color: '#234d42' },
});
