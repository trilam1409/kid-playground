import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { File, Paths } from 'expo-file-system';
import * as Speech from 'expo-speech';
import * as Picker from 'expo-image-picker';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioPlayer, useAudioRecorder } from 'expo-audio';

const games = [
  ['🧦', 'Cái vớ', 'Con kiếm cái vớ rồi đem qua cho ba mẹ nghen!'],
  ['🥄', 'Cái muỗng', 'Mình đi kiếm cái muỗng để xúc cơm nha!'],
  ['⚽', 'Trái banh', 'Con kiếm trái banh rồi lăn qua cho ba mẹ nha!'],
  ['🐱', 'Mèo con', 'Mình đi nhẹ nhẹ như mèo con nghen!'],
  ['🐰', 'Thỏ con', 'Con đưa hai tay lên đầu làm tai thỏ coi!'],
  ['🤗', 'Ôm nhau', 'Con lại đây ôm ba mẹ một cái nè!'],
];
const colors = ['#f9d9aa', '#c9e6f5', '#d8e8c4', '#f7d4cf', '#e2d9f4', '#fde9a8'];
type Media = { photo?: string; voice?: string };
const config = new File(Paths.document, 'games.json');

function save(media: Media[], index: number, key: keyof Media, uri: string) {
    const previous = media[index][key];
    const file = new File(Paths.document, Date.now() + new File(uri).extension);
    new File(uri).copy(file);
    const next = media.map((entry, i) => i === index ? { ...entry, [key]: file.uri } : entry);
    config.write(JSON.stringify(next));
    if (previous) new File(previous).delete();
    return next;
}

function Game() {
  const { width, height } = useWindowDimensions();
  const [media, setMedia] = useState<Media[]>(() =>
    config.exists ? JSON.parse(config.textSync()) : games.map(() => ({})));
  const [round, setRound] = useState(0);
  const [chosen, setChosen] = useState<number>();
  const [editing, setEditing] = useState(false);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const player = useAudioPlayer(null);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const size = Math.min(width / 3.6, height / 2.6);

  useEffect(() => () => { Speech.stop(); }, []);

  function silence() {
    player.pause();
    Speech.stop();
  }

  async function play(id: number) {
    silence();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    const voice = media[id].voice;
    if (voice) {
      player.replace(voice);
      player.play();
    } else {
      Speech.speak(games[id][2], { language: 'vi-VN', rate: 0.85 });
    }
  }

  async function edit(action: 'photo' | 'record' | 'play') {
    setBusy(true);
    try {
      silence();
      if (action === 'photo') {
        const result = await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
        if (!result.canceled) setMedia(save(media, index, 'photo', result.assets[0].uri));
      } else if (action === 'play') {
        await play(index);
      } else if (recording) {
        await recorder.stop();
        setRecording(false);
        if (recorder.uri) setMedia(save(media, index, 'voice', recorder.uri));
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

  function card(id: number, small = false) {
    const side = small ? 84 : size;
    const photo = media[id].photo;
    return (
      <Pressable key={id} disabled={busy || recording || chosen !== undefined}
        accessibilityLabel={games[id][1]} accessibilityRole="button"
        style={[styles.card, { width: side, height: side, backgroundColor: colors[id] },
          small && index === id && { borderWidth: 4, borderColor: '#285c4c' }]}
        onPress={() => {
          if (editing) {
            silence();
            setIndex(id);
          } else {
            setChosen(id);
            play(id).catch(() => Alert.alert(games[id][2]));
          }
        }}>
        {photo ? <Image source={{ uri: photo }} style={styles.image} /> :
          <Text style={{ fontSize: side * 0.54 }}>{games[id][0]}</Text>}
      </Pressable>
    );
  }

  function button(label: string, action: () => void, disabled = false) {
    return <Pressable disabled={busy || disabled} style={styles.button} onPress={action}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>;
  }

  return (
    <SafeAreaView style={[styles.page, chosen !== undefined && { backgroundColor: '#e1e8de' }]}>
      {editing ? (
        <ScrollView contentContainerStyle={styles.center}>
          <Text style={styles.title}>Góc ba mẹ</Text>
          <View style={styles.row}>{games.map((_, id) => card(id, true))}</View>
          <Text style={styles.title}>{games[index][1]}</Text>
          <Text style={styles.prompt}>{games[index][2]}</Text>
          <View style={styles.row}>
            {button('Chọn ảnh', () => edit('photo'), recording)}
            {button(recording ? 'Dừng rồi lưu' : 'Thu âm', () => edit('record'))}
            {button('Nghe thử', () => edit('play'), recording)}
          </View>
          {button('Về trò chơi', () => { silence(); setEditing(false); }, recording)}
        </ScrollView>
      ) : (
        <>
          <View style={styles.center}>
            {chosen === undefined ? <>
              <Text style={styles.title}>Bé đi tìm</Text>
              <View style={styles.row}>{[0, 1, 2].map(i => card(round * 3 + i))}</View>
            </> : <Text style={styles.prompt}>{games[chosen][2]}</Text>}
          </View>
          <Pressable style={styles.parent} delayLongPress={1500} onLongPress={() => {
            silence();
            if (chosen === undefined) setEditing(true);
            else {
              setRound(1 - round);
              setChosen(undefined);
            }
          }}>
            <Text style={styles.hint}>Ba mẹ giữ 1,5 giây để {chosen === undefined ? 'chỉnh trò chơi' : 'mở lượt mới'}</Text>
          </Pressable>
        </>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><Game /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff9ee' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 32 },
  title: { fontWeight: '700', color: '#234d42', fontSize: 40 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 18 },
  card: { borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  prompt: { fontSize: 28, color: '#36554d', textAlign: 'center', maxWidth: 600 },
  button: { backgroundColor: '#285c4c', borderRadius: 20, padding: 18 },
  label: { color: 'white', fontSize: 20, fontWeight: '600' },
  parent: { alignSelf: 'center', padding: 24 },
  hint: { fontSize: 17, color: '#53675f' },
});
