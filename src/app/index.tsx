import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { usePlayTimeLock } from '@/components/play-time-lock';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '@/components/game-styles';

const games = [
  { title: 'Bé đi tìm', icon: '🔎', color: '#f9d9aa', route: '/find' },
  { title: 'Âm thanh bí ẩn', icon: '👂', color: '#c9e6f5', route: '/mystery' },
  { title: 'Biến hình thành động vật', icon: '🐘', color: '#d8e8c4', route: '/animals' },
  { title: 'Sao biển đi dạo', icon: '🐚', color: '#aee4da', route: '/sao-bien' },
  { title: 'Bé tập vẽ', icon: '✏️', color: '#F2EBDD', route: '/drawing-setup' },
] as const;

export default function GameMenu() {
  const { minutes, enabled, setMinutes, setEnabled } = usePlayTimeLock();
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.center}>
        <Text style={styles.title}>Bé chơi gì nè?</Text>
        <View style={local.lockSettings}>
          <View style={local.lockRow}>
            <Text style={local.lockTitle}>⏰ Hẹn giờ nghỉ</Text>
            <Switch accessibilityLabel="Bật hẹn giờ khóa" value={enabled} onValueChange={setEnabled} />
          </View>
          <View style={local.lockRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="Giảm một phút" disabled={minutes <= 1} onPress={() => setMinutes(minutes - 1)} style={[local.minuteButton, minutes <= 1 && { opacity: 0.4 }]}><Text style={local.minuteButtonText}>−</Text></Pressable>
            <Text style={local.minutes}>{minutes} phút</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Tăng một phút" disabled={minutes >= 180} onPress={() => setMinutes(minutes + 1)} style={[local.minuteButton, minutes >= 180 && { opacity: 0.4 }]}><Text style={local.minuteButtonText}>+</Text></Pressable>
          </View>
          <Text style={local.lockHint}>{enabled ? 'Đang đếm giờ; đổi số phút sẽ bắt đầu lại.' : 'Bật để bắt đầu đếm giờ.'}</Text>
        </View>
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
  lockSettings: { alignItems: 'center', gap: 10, padding: 16, backgroundColor: '#fff', borderRadius: 24, width: '100%', maxWidth: 420 },
  lockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  lockTitle: { fontSize: 21, fontWeight: '700', color: '#234d42' },
  minuteButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#d8e8c4', alignItems: 'center', justifyContent: 'center' },
  minuteButtonText: { fontSize: 28, color: '#234d42', lineHeight: 32 },
  minutes: { fontSize: 21, color: '#234d42', fontWeight: '600', minWidth: 80, textAlign: 'center' },
  lockHint: { color: '#53675f', fontSize: 15, textAlign: 'center' },
  tile: { width: 236, maxWidth: '100%', minHeight: 235, padding: 20, gap: 16 },
  icon: { fontSize: 95 },
  name: { fontSize: 25, fontWeight: '700', minHeight: 62, textAlign: 'center', color: '#234d42' },
});
