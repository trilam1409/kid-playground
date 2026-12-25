import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { loadMedia } from '@/storage/media';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameCard } from '@/components/game-card';
import { styles } from '@/components/game-styles';
import { games } from '@/constants/games';
import { useGameAudio } from '@/hooks/use-game-audio';

export default function GameScreen() {
  const { width, height } = useWindowDimensions();
  const [media, setMedia] = useState(loadMedia);
  const [round, setRound] = useState(0);
  const [chosen, setChosen] = useState<number>();
  const { play, silence } = useGameAudio(media);
  const size = Math.min(width / 3.6, height / 2.6);

  useFocusEffect(useCallback(() => {
    setMedia(loadMedia());
  }, []));

  function onParentPress() {
    silence();
    if (chosen === undefined) {
      router.push('/parents');
    } else {
      setRound(1 - round);
      setChosen(undefined);
    }
  }

  return (
    <SafeAreaView style={[styles.page, chosen !== undefined && { backgroundColor: '#e1e8de' }]}>
      <View style={styles.center}>
        {chosen === undefined ? (
          <>
            <Text style={styles.title}>Bé đi tìm</Text>
            <View style={styles.row}>
              {[0, 1, 2].map(offset => {
                const id = round * 3 + offset;
                return (
                  <GameCard
                    key={id}
                    id={id}
                    side={size}
                    photo={media[id].photo}
                    onPress={() => {
                      setChosen(id);
                      play(id).catch(() => Alert.alert(games[id][2]));
                    }}
                  />
                );
              })}
            </View>
          </>
        ) : (
          <Text style={styles.prompt}>{games[chosen][2]}</Text>
        )}
      </View>
      <Pressable style={styles.parent} delayLongPress={1500} onLongPress={onParentPress}>
        <Text style={styles.hint}>
          Ba mẹ giữ 1,5 giây để {chosen === undefined ? 'chỉnh trò chơi' : 'mở lượt mới'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
