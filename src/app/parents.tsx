import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Picker from 'expo-image-picker';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import { loadMedia, saveMedia } from '@/storage/media';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GameCard } from '@/components/game-card';
import { styles } from '@/components/game-styles';
import { games } from '@/constants/games';
import { useGameAudio } from '@/hooks/use-game-audio';

export default function ParentsScreen() {
  const [media, setMedia] = useState(loadMedia);
  const { play, silence } = useGameAudio(media);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  async function edit(action: 'photo' | 'record' | 'play') {
    setBusy(true);
    try {
      silence();
      if (action === 'photo') {
        const result = await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
        if (!result.canceled) setMedia(saveMedia(media, index, 'photo', result.assets[0].uri));
      } else if (action === 'play') {
        await play(index);
      } else if (recording) {
        await recorder.stop();
        setRecording(false);
        if (recorder.uri) setMedia(saveMedia(media, index, 'voice', recorder.uri));
        await setAudioModeAsync({ allowsRecording: false });
      } else {
        const permission = await AudioModule.requestRecordingPermissionsAsync();
        if (!permission.granted) return Alert.alert('Ba mẹ cho phép dùng micrô trong Cài đặt nha.');
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
        setRecording(true);
      }
    } catch {
      Alert.alert('Chưa được rồi. Ba mẹ thử lại nha.');
    } finally {
      setBusy(false);
    }
  }

  function button(label: string, action: () => void, disabled = false) {
    return <Pressable disabled={busy || disabled} style={styles.button} onPress={action}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>;
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.center}>
        <Text style={styles.title}>Góc ba mẹ</Text>
        <View style={styles.row}>
          {games.map((game, id) => (
            <GameCard
              key={game[1]}
              id={id}
              side={84}
              photo={media[id].photo}
              selected={index === id}
              disabled={busy || recording}
              onPress={() => {
                silence();
                setIndex(id);
              }}
            />
          ))}
        </View>
        <Text style={styles.title}>{games[index][1]}</Text>
        <Text style={styles.prompt}>{games[index][2]}</Text>
        <View style={styles.row}>
          {button('Chọn ảnh', () => edit('photo'), recording)}
          {button(recording ? 'Dừng rồi lưu' : 'Thu âm', () => edit('record'))}
          {button('Nghe thử', () => edit('play'), recording)}
        </View>
        {button('Về trò chơi', () => {
          silence();
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }, recording)}
      </ScrollView>
    </SafeAreaView>
  );
}
