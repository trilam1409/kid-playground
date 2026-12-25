import { useCallback, useEffect, useState } from 'react';
import { Animated, Alert, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { loadMedia } from '@/storage/media';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameCard } from '@/components/game-card';
import { styles } from '@/components/game-styles';
import { useGameAudio } from '@/hooks/use-game-audio';

function playableActivities() {
  return loadMedia().filter(activity => activity.enabled !== false);
}

export default function GameScreen() {
  const { width, height } = useWindowDimensions();
  const [media, setMedia] = useState(playableActivities);
  const [round, setRound] = useState(0);
  const [chosen, setChosen] = useState<number>();
  const [found, setFound] = useState(false);
  const [scale] = useState(() => new Animated.Value(0));
  const { play, celebrate, silence } = useGameAudio(media);
  const size = Math.min(width / 3.6, height / 2.6);

  useFocusEffect(useCallback(() => {
    setMedia(playableActivities());
    setRound(0);
  }, []));

  const nextRound = useCallback(() => {
    setRound(current => (current + 1) % Math.ceil(media.length / 3));
    setChosen(undefined);
    setFound(false);
  }, [media.length]);

  useEffect(() => {
    if (!found) return;
    const bounce = Animated.spring(scale, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    });
    bounce.start();
    const timer = setTimeout(nextRound, 2500);
    return () => {
      clearTimeout(timer);
      bounce.stop();
      scale.setValue(0);
    };
  }, [found, scale, nextRound]);

  function onParentPress() {
    silence();
    if (chosen === undefined) {
      router.push('/parents');
    } else {
      nextRound();
    }
  }

  return (
    <SafeAreaView style={[styles.page, chosen !== undefined && { backgroundColor: '#e1e8de' }]}>
      <View style={styles.center}>
        {chosen === undefined ? (
          <>
            <Text style={styles.title}>Bé đi tìm</Text>
            <View style={styles.row}>
              {!media.length && <Text style={styles.prompt}>Ba mẹ vô Góc ba mẹ bật hoặc thêm hoạt động cho bé nha!</Text>}
              {[0, 1, 2].slice(0, media.length).map(offset => {
                const id = (round * 3 + offset) % media.length;
                return (
                  <GameCard
                    key={id}
                    id={id}
                    side={size}
                    activity={media[id]}
                    onPress={() => {
                      setChosen(id);
                      play(id).catch(() => Alert.alert(media[id].prompt));
                    }}
                  />
                );
              })}
            </View>
          </>
        ) : found ? (
          <Animated.View style={{ alignItems: 'center', gap: 20, transform: [{ scale }] }}>
            <Text style={{ fontSize: 64 }}>⭐🌟⭐</Text>
            <Text style={styles.title}>Bingo! Giỏi quá!</Text>
          </Animated.View>
        ) : (
          <>
            <Text style={styles.prompt}>{media[chosen].prompt}</Text>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.bingo, pressed && { transform: [{ scale: 0.95 }] }]}
              onPress={() => {
                setFound(true);
                celebrate();
              }}>
              <Text style={styles.bingoLabel}>Bingo!</Text>
            </Pressable>
          </>
        )}
      </View>
      <Pressable accessibilityRole="button" style={styles.parent} onPress={() => {
        silence();
        if (router.canGoBack()) router.back();
        else router.replace('/');
      }}>
        <Text style={styles.hint}>‹  Chọn trò chơi</Text>
      </Pressable>
      <Pressable style={styles.parent} delayLongPress={1500} onLongPress={onParentPress}>
        <Text style={styles.hint}>
          Ba mẹ giữ 1,5 giây để {chosen === undefined ? 'chỉnh trò chơi' : 'mở lượt mới'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
