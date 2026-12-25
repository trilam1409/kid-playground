import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { cucTran } from '@/constants/cuc-tran';
import * as Speech from 'expo-speech';
import { useKeepAwake } from 'expo-keep-awake';
import { styles } from '@/components/game-styles';
import { loadAnimals, loadSeconds, type Animal } from '@/storage/animals';

type TurnProps = { animal: Animal; seconds: number; next: () => void };

function AnimalTurn({ animal, seconds, next }: TurnProps) {
  useKeepAwake();
  const [photoFailed, setPhotoFailed] = useState(false);
  const source = animal.voice ?? cucTran(animal.prompt);
  const player = useAudioPlayer(source ?? null);

  useEffect(() => {
    let active = true;
    let speaking = false;
    let waiting = false;
    let timer: ReturnType<typeof setTimeout>;

    function startMovement() {
      if (!active || waiting) return;
      waiting = true;
      clearTimeout(timer);
      timer = setTimeout(next, seconds * 1000);
    }

    function readPrompt() {
      if (!active || speaking || waiting) return;
      speaking = true;
      clearTimeout(timer);
      timer = setTimeout(startMovement, 15000);
      Speech.speak(animal.prompt, {
        language: 'vi-VN',
        rate: 0.85,
        onDone: startMovement,
        onError: startMovement,
      });
    }

    const subscription = player.addListener('playbackStatusUpdate', status => {
      if (!active || speaking || waiting) return;
      if (status.error) readPrompt();
      else if (status.didJustFinish) startMovement();
    });

    async function instruct() {
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (!active) return;
      if (source == null) return readPrompt();
      player.play();
      timer = setTimeout(() => {
        if (!player.isLoaded) {
          player.pause();
          readPrompt();
        }
      }, 3000);
    }

    instruct().catch(readPrompt);
    return () => {
      active = false;
      clearTimeout(timer);
      subscription.remove();
      if (speaking) Speech.stop();
    };
  }, [animal, next, player, seconds, source]);

  return (
    <>
      {animal.photo && !photoFailed ? (
        <Image
          source={{ uri: animal.photo }}
          accessibilityLabel={animal.name}
          resizeMode="contain"
          style={local.photo}
          onError={() => setPhotoFailed(true)}
        />
      ) : (
        <View style={[styles.card, local.picture]}>
          <Text style={local.icon}>{animal.icon}</Text>
        </View>
      )}
      <Text style={styles.title}>{animal.name}</Text>
      {!animal.voice && <Text style={styles.prompt}>{animal.prompt}</Text>}
      <Pressable accessibilityRole="button" style={styles.button} onPress={next}>
        <Text style={styles.label}>Tiếp tục</Text>
      </Pressable>
    </>
  );
}

export default function AnimalsScreen() {
  const [animals] = useState(() => loadAnimals().filter(animal => animal.enabled !== false));
  const [seconds] = useState(loadSeconds);
  const [index, setIndex] = useState(0);
  const next = useCallback(() => setIndex(index + 1), [index]);

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.center}>
        {animals.length === 0 ? (
          <Text style={styles.prompt}>Ba mẹ vô Góc ba mẹ bật hoặc thêm con vật cho bé nha!</Text>
        ) : animals[index] ? (
          <AnimalTurn key={index} animal={animals[index]} seconds={seconds} next={next} />
        ) : (
          <>
            <Text style={local.icon}>🌟</Text>
            <Text style={styles.prompt}>Bé biến hình giỏi quá!</Text>
            <Pressable accessibilityRole="button" style={styles.button} onPress={() => setIndex(0)}>
              <Text style={styles.label}>Chơi lại</Text>
            </Pressable>
          </>
        )}
        <Pressable
          accessibilityRole="button"
          style={styles.parent}
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
          <Text style={styles.hint}>‹  Chọn trò chơi</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  photo: { width: '100%', maxWidth: 480, height: 320, borderRadius: 24 },
  picture: { backgroundColor: '#d8e8c4', width: 250, height: 250, borderRadius: 80 },
  icon: { fontSize: 145 },
});
