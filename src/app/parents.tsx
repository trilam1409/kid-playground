import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { cucTran, answerPrompt } from '@/constants/cuc-tran';
import * as Speech from 'expo-speech';
import * as Picker from 'expo-image-picker';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder, useAudioPlayer } from 'expo-audio';
import { addActivity, loadMedia, removeActivityMedia, saveActivities, saveMedia } from '@/storage/media';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmojiPicker } from '@/components/emoji-picker';
import { ItemActions } from '@/components/item-actions';
import { removeFiles } from '@/storage/files';
import { GameCard } from '@/components/game-card';
import { styles } from '@/components/game-styles';
import { loadSounds, loadTiming, removeAnswerMedia, saveAnswer, saveSound, saveSounds, saveTiming, type Timing } from '@/storage/mystery';
import { addAnimal, loadAnimals, loadSeconds, removeAnimalMedia, saveAnimalPhoto, saveAnimals, saveInstruction, saveSeconds } from '@/storage/animals';
import { useGameAudio } from '@/hooks/use-game-audio';

export default function ParentsScreen() {
  const [media, setMedia] = useState(loadMedia);
  const [game, setGame] = useState('Bé đi tìm');
  const soundMode = game === 'Âm thanh bí ẩn';
  const animalMode = game === 'Biến hình thành động vật';
  const [animals, setAnimals] = useState(loadAnimals);
  const [animalIndex, setAnimalIndex] = useState(0);
  const animal = animals[animalIndex];
  const [addingAnimal, setAddingAnimal] = useState(false);
  const [animalIcon, setAnimalIcon] = useState('🐾');
  const [soundIcon, setSoundIcon] = useState('🎙️');
  const [activityIcon, setActivityIcon] = useState('');
  const [animalName, setAnimalName] = useState('');
  const [instruction, setInstruction] = useState('');
  const [seconds, setSeconds] = useState(loadSeconds);
  const { play, silence } = useGameAudio(animalMode ? animals : media);
  const [index, setIndex] = useState(0);
  const [timing, setTiming] = useState(loadTiming);
  const [sounds, setSounds] = useState(loadSounds);
  const [soundId, setSoundId] = useState<string | null>(sounds[0]?.id ?? null);
  const selected = sounds.find(sound => sound.id === soundId);
  const preview = useAudioPlayer(null);
  const [answer, setAnswer] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const [recordingTarget, setRecordingTarget] = useState<'record' | 'clue' | null>(null);
  const recording = recordingTarget !== null;
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  function changeTiming(changes: Partial<Timing>) {
    const next = { ...timing, ...changes };
    try {
      saveTiming(next);
      setTiming(next);
    } catch {
      Alert.alert('Chưa lưu được thời gian chờ. Ba mẹ thử lại nha.');
    }
  }

  function changeSeconds(value: number) {
    try {
      saveSeconds(value);
      setSeconds(value);
    } catch {
      Alert.alert('Chưa lưu được thời gian. Ba mẹ thử lại nha.');
    }
  }

  function saveNewAnimal() {
    try {
      addAnimal(animalName.trim(), instruction.trim(), animalIcon || '🐾');
      const updated = loadAnimals();
      setAnimals(updated);
      setAnimalIndex(updated.length - 1);
      setAddingAnimal(false);
    } catch {
      Alert.alert('Chưa lưu được con vật. Ba mẹ thử lại nha.');
    }
  }

  function saveActivity() {
    try {
      setMedia(addActivity(media, name.trim(), prompt.trim(), activityIcon));
      setIndex(media.length);
      setAdding(false);
    } catch {
      Alert.alert('Chưa lưu được. Ba mẹ thử lại nha.');
    }
  }

  function stopAudio() {
    silence();
    preview.pause();
  }

  async function edit(action: 'photo' | 'record' | 'play' | 'clue') {
    preview.pause();
    setBusy(true);
    try {
      silence();
      if (action === 'photo') {
        const result = await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
        if (result.canceled) return;
        const uri = result.assets[0].uri;
        if (animalMode) {
          saveAnimalPhoto(animal, uri);
          setAnimals(loadAnimals());
        } else if (soundMode && selected) {
          saveAnswer(selected, 'photo', uri);
          setSounds(loadSounds());
        } else {
          setMedia(saveMedia(media, index, 'photo', uri));
        }
      } else if (action === 'play') {
        await play(animalMode ? animalIndex : index);
      } else if (recording) {
        await recorder.stop();
        setRecordingTarget(null);
        await setAudioModeAsync({ allowsRecording: false });
        if (!recorder.uri) throw new Error('Missing recording');
        if (animalMode) {
          saveInstruction(animal, recorder.uri);
          setAnimals(loadAnimals());
        } else if (soundMode && selected) {
          if (recordingTarget === 'clue') saveSound(recorder.uri, selected.answer, selected.icon, selected);
          else saveAnswer(selected, 'voice', recorder.uri);
          setSounds(loadSounds());
        } else if (soundMode) {
          setSoundId(saveSound(recorder.uri, answer.trim(), soundIcon || '🎙️'));
          setSounds(loadSounds());
          setAnswer('');
          setSoundIcon('🎙️');
          Alert.alert('Đã thêm âm thanh', answer.trim());
        } else {
          setMedia(saveMedia(media, index, 'voice', recorder.uri));
        }
      } else {
        const permission = await AudioModule.requestRecordingPermissionsAsync();
        if (!permission.granted) return Alert.alert('Ba mẹ cho phép dùng micrô trong Cài đặt nha.');
        await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
        await recorder.prepareToRecordAsync();
        recorder.record();
        setRecordingTarget(action);
      }
    } catch {
      Alert.alert('Chưa được rồi. Ba mẹ thử lại nha.');
    } finally {
      setBusy(false);
    }
  }

  function button(label: string, action: () => void, disabled = false) {
    return <Pressable disabled={busy || disabled} style={[styles.button, (busy || disabled) && { opacity: 0.5 }]} onPress={action}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>;
  }

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.center}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        <Text style={styles.title}>Góc ba mẹ</Text>
        <View style={styles.row}>
          {['Bé đi tìm', 'Âm thanh bí ẩn', 'Biến hình thành động vật'].map(title => {
            const active = game === title;
            return (
              <Pressable
                key={title}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                disabled={busy || recording}
                style={[styles.button, !active && { backgroundColor: '#e1e8de' }]}
                onPress={() => {
                  silence();
                  preview.pause();
                  setGame(title);
                }}>
                <Text style={[styles.label, !active && { color: '#234d42' }]}>{title}</Text>
              </Pressable>
            );
          })}
        </View>
        {animalMode && (
          <>
            <View style={styles.timing}>
              <Text style={styles.setting}>Thời gian cho bé làm theo</Text>
              <Text style={styles.hint}>Tính từ lúc nghe xong lời hướng dẫn</Text>
              <View style={[styles.row, { alignItems: 'center' }]}>
                {button('−', () => changeSeconds(seconds - 1), seconds <= 1)}
                <Text style={styles.setting}>{seconds} giây</Text>
                {button('+', () => changeSeconds(seconds + 1), seconds >= 60)}
              </View>
            </View>
            <View style={styles.row}>
              {animals.map((item, id) => (
                <View key={item.id} style={item.enabled === false && { opacity: 0.5 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: !addingAnimal && id === animalIndex }}
                    disabled={busy || recording}
                    style={[styles.sound, !addingAnimal && id === animalIndex && styles.selectedSound]}
                    onPress={() => {
                      silence();
                      setAddingAnimal(false);
                      setAnimalIndex(id);
                    }}>
                    {item.photo && (
                      <Image source={{ uri: item.photo }} style={{ width: 64, height: 64, borderRadius: 14 }} />
                    )}
                    <Text style={styles.setting}>{item.photo ? item.name : item.icon + ' ' + item.name}</Text>
                    <Text style={styles.hint}>{item.voice ? 'Giọng ba mẹ' : cucTran(item.prompt) != null ? 'Cúc Trân' : 'Giọng máy'}</Text>
                  </Pressable>
                </View>
              ))}
              {button('+ Thêm con vật', () => {
                silence();
                setAnimalIcon('🐾');
                setAnimalName('');
                setInstruction('');
                setAddingAnimal(true);
              }, recording || addingAnimal)}
            </View>
            {addingAnimal ? (
              <>
                <TextInput
                  autoFocus
                  style={styles.input}
                  placeholder="Tên con vật, ví dụ Vịt con"
                  accessibilityLabel="Tên con vật"
                  value={animalName}
                  onChangeText={setAnimalName}
                  maxLength={40}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Vịt con ơi, mình đi lạch bạch nha!"
                  accessibilityLabel="Lời hướng dẫn cho bé"
                  value={instruction}
                  onChangeText={setInstruction}
                  multiline
                  maxLength={180}
                />
                <EmojiPicker value={animalIcon} onChange={setAnimalIcon} />
                <View style={styles.row}>
                  {button('Hủy', () => setAddingAnimal(false))}
                  {button('Lưu con vật', saveNewAnimal, !animalName.trim() || !instruction.trim())}
                </View>
              </>
            ) : animal && (
              <>
                {animal.photo && (
                  <Image
                    source={{ uri: animal.photo }}
                    accessibilityLabel={animal.name}
                    resizeMode="contain"
                    style={{ width: 200, height: 160, borderRadius: 20 }}
                  />
                )}
                <Text style={styles.setting}>{animal.name}</Text>
                <Text style={styles.prompt}>{animal.prompt}</Text>
                <ItemActions
                  icon={animal.icon}
                  name={animal.name}
                  prompt={animal.prompt}
                  disabled={busy || recording}
                  enabled={animal.enabled !== false}
                  onToggle={enabled => {
                    const next = animals.map(item => item.id === animal.id ? { ...item, enabled } : item);
                    saveAnimals(next);
                    setAnimals(next);
                  }}
                  stopAudio={stopAudio}
                  save={(name, prompt, icon) => {
                    const next = animals.map(item => item.id === animal.id ? { ...item, name, prompt, icon: icon || animal.icon } : item);
                    saveAnimals(next);
                    setAnimals(next);
                  }}
                  remove={() => {
                    const next = animals.filter(item => item.id !== animal.id);
                    saveAnimals(next);
                    setAnimals(next);
                    setAnimalIndex(0);
                    removeFiles(animal.photo, animal.voice);
                  }}
                  removeMedia={kind => {
                    removeAnimalMedia(animal.id, kind);
                    setAnimals(loadAnimals());
                  }}
                  voice={animal.voice}
                  photo={animal.photo}
                >
                  {button(animal.photo ? 'Đổi hình' : 'Chọn hình', () => edit('photo'), recording)}
                  {button(recording ? 'Dừng rồi lưu' : animal.voice ? 'Thu lại hướng dẫn' : 'Thu âm hướng dẫn',
                    () => edit('record'))}
                  {button('Nghe thử', () => edit('play'), recording)}
                </ItemActions>
              </>
            )}
          </>
        )}
        {soundMode && (
          <>
            <View style={styles.timing}>
              <View style={[styles.row, { alignItems: 'center' }]}>
                <Text style={styles.setting}>Tự hiện đáp án</Text>
                <Switch
                  accessibilityLabel="Tự hiện đáp án"
                  value={timing.automatic}
                  onValueChange={automatic => changeTiming({ automatic })}
                />
              </View>
              {timing.automatic ? (
                <>
                  <Text style={styles.hint}>Thời gian chờ sau khi phát xong âm thanh</Text>
                  <View style={[styles.row, { alignItems: 'center' }]}>
                    {button('−', () => changeTiming({ seconds: timing.seconds - 1 }), timing.seconds <= 1)}
                    <Text style={styles.setting}>{timing.seconds} giây</Text>
                    {button('+', () => changeTiming({ seconds: timing.seconds + 1 }), timing.seconds >= 60)}
                  </View>
                </>
              ) : (
                <Text style={styles.hint}>Khi bé đoán xong, ba mẹ bấm “Xem đáp án” nha.</Text>
              )}
            </View>
            <View style={styles.row}>
              {sounds.map(sound => (
                <View key={sound.id} style={sound.enabled === false && { opacity: 0.5 }}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: sound.id === soundId }}
                    disabled={busy || recording}
                    style={[styles.sound, sound.id === soundId && styles.selectedSound]}
                    onPress={() => {
                      preview.pause();
                      setSoundId(sound.id);
                    }}>
                    <Text style={styles.hint}>{sound.icon} {sound.answer}</Text>
                    <Text style={styles.hint}>{sound.voice ? 'Giọng ba mẹ' : cucTran(answerPrompt(sound.answer)) != null ? 'Cúc Trân' : 'Giọng máy'}</Text>
                  </Pressable>
                </View>
              ))}
              {button('+ Thêm âm thanh', () => {
                preview.pause();
                setSoundId(null);
              }, recording)}
            </View>
            {selected ? (
              <>
                {selected.photo && (
                  <Image
                    source={{ uri: selected.photo }}
                    accessibilityLabel={selected.answer}
                    resizeMode="contain"
                    style={{ width: 200, height: 160, borderRadius: 20 }}
                  />
                )}
                <Text style={styles.prompt}>{selected.answer}</Text>
                <ItemActions
                  icon={selected.icon}
                  name={selected.answer}
                  disabled={busy || recording}
                  enabled={selected.enabled !== false}
                  onToggle={enabled => {
                    const next = sounds.map(item => item.id === selected.id ? { ...item, enabled } : item);
                    saveSounds(next);
                    setSounds(next);
                  }}
                  stopAudio={stopAudio}
                  save={(answer, _prompt, icon) => {
                    const next = sounds.map(item => item.id === selected.id ? { ...item, answer, icon: icon || selected.icon } : item);
                    saveSounds(next);
                    setSounds(next);
                  }}
                  remove={() => {
                    const next = sounds.filter(item => item.id !== selected.id);
                    saveSounds(next);
                    setSounds(next);
                    setSoundId(next[0]?.id ?? null);
                    removeFiles(selected.photo, selected.voice, selected.source);
                  }}
                  removeMedia={kind => {
                    removeAnswerMedia(selected.id, kind);
                    setSounds(loadSounds());
                  }}
                  voice={selected.voice}
                  photo={selected.photo}
                >
                  {button(selected.photo ? 'Đổi hình đáp án' : 'Chọn hình đáp án', () => edit('photo'), recording)}
                  {button('Nghe câu đố', () => {
                    stopAudio();
                    preview.replace(selected.source);
                    preview.play();
                  }, recording)}
                  {button(recordingTarget === 'clue' ? 'Dừng rồi lưu' : 'Thu lại câu đố',
                    () => edit('clue'), recordingTarget === 'record')}
                  {button(recordingTarget === 'record' ? 'Dừng rồi lưu' : selected.voice ? 'Thu lại đáp án' : 'Thu âm đáp án',
                    () => edit('record'), recordingTarget === 'clue')}
                  {button('Nghe đáp án', () => {
                    stopAudio();
                    const prompt = answerPrompt(selected.answer);
                    const source = selected.voice ?? cucTran(prompt);
                    if (source != null) {
                      preview.replace(source);
                      preview.play();
                    } else {
                      Speech.speak(prompt, { language: 'vi-VN', rate: 0.85 });
                    }
                  }, recording)}
                </ItemActions>
              </>
            ) : (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Đáp án, ví dụ Tiếng mèo kêu"
                  accessibilityLabel="Đáp án"
                  value={answer}
                  onChangeText={setAnswer}
                  editable={!busy && !recording}
                  maxLength={24}
                />
                <EmojiPicker value={soundIcon} onChange={setSoundIcon} disabled={busy || recording} />
                {button(recording ? 'Dừng rồi lưu' : 'Thu âm câu đố', () => edit('record'), !answer.trim())}
              </>
            )}
          </>
        )}
        {!animalMode && !soundMode && (
          <>
            <View style={styles.row}>
              {media.map((activity, id) => (
                <View key={id} style={activity.enabled === false && { opacity: 0.5 }}>
                  <GameCard
                    id={id}
                    side={84}
                    activity={activity}
                    selected={!adding && index === id}
                    disabled={busy || recording}
                    onPress={() => {
                      silence();
                      setAdding(false);
                      setIndex(id);
                    }}
                  />
                </View>
              ))}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Thêm hoạt động"
                disabled={busy || recording || adding}
                style={[styles.card, styles.addActivity]}
                onPress={() => {
                  silence();
                  setActivityIcon('');
                  setName('');
                  setPrompt('');
                  setAdding(true);
                }}>
                <Text style={styles.title}>+</Text>
              </Pressable>
            </View>
            {adding ? (
              <>
                <TextInput
                  autoFocus
                  style={styles.input}
                  placeholder="Tên hoạt động"
                  accessibilityLabel="Tên hoạt động"
                  value={name}
                  onChangeText={setName}
                  maxLength={40}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Lời nhắc cho bé"
                  accessibilityLabel="Lời nhắc cho bé"
                  value={prompt}
                  onChangeText={setPrompt}
                  maxLength={180}
                  multiline
                />
                <EmojiPicker value={activityIcon} onChange={setActivityIcon} />
                <View style={styles.row}>
                  {button('Hủy', () => setAdding(false))}
                  {button('Lưu hoạt động', saveActivity, !name.trim() || !prompt.trim())}
                </View>
              </>
            ) : media[index] && (
              <>
                <Text style={styles.title}>{media[index].name}</Text>
                <Text style={styles.prompt}>{media[index].prompt}</Text>
                <ItemActions
                  icon={media[index].icon}
                  name={media[index].name}
                  prompt={media[index].prompt}
                  disabled={busy || recording}
                  enabled={media[index].enabled !== false}
                  onToggle={enabled => {
                    const next = media.map((item, i) => i === index ? { ...item, enabled } : item);
                    setMedia(saveActivities(next));
                  }}
                  stopAudio={stopAudio}
                  save={(name, prompt, icon) => {
                    const next = media.map((item, i) => i === index ? { ...item, name, prompt, icon } : item);
                    setMedia(saveActivities(next));
                  }}
                  remove={() => {
                    setMedia(saveActivities(media.filter((_, i) => i !== index)));
                    setIndex(0);
                    removeFiles(media[index].photo, media[index].voice);
                  }}
                  removeMedia={kind => {
                    setMedia(removeActivityMedia(media, index, kind));
                  }}
                  voice={media[index].voice}
                  photo={media[index].photo}
                >
                  {button('Chọn ảnh', () => edit('photo'), recording)}
                  {button(recording ? 'Dừng rồi lưu' : 'Thu âm', () => edit('record'))}
                  {button('Nghe thử', () => edit('play'), recording)}
                </ItemActions>
              </>
            )}
          </>
        )}
        {button('Về trò chơi', () => {
          silence();
          preview.pause();
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }, recording)}
      </ScrollView>
    </SafeAreaView>
  );
}
