import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { cucTran, answerPrompt } from '@/constants/cuc-tran';
import * as Speech from 'expo-speech';
import { router } from 'expo-router';
import { styles } from '@/components/game-styles';
import { loadTiming, newGame, type Mystery } from '@/storage/mystery';

type QuestionProps = {
  sound: Mystery;
  next: () => void;
  waitSeconds: number | null;
};

function Question({ sound, next, waitSeconds }: QuestionProps) {
  const player = useAudioPlayer(sound.source);
  const prompt = answerPrompt(sound.answer);
  const source = sound.voice ?? cucTran(prompt);
  const voice = useAudioPlayer(source ?? null);
  const [phase, setPhase] = useState<'listen' | 'guess' | 'answer' | 'error'>('listen');

  useEffect(() => {
    let active = true;
    const subscription = player.addListener('playbackStatusUpdate', status => {
      if (status.didJustFinish) setPhase(current => current === 'listen' ? 'guess' : current);
    });
    setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true })
      .then(() => { if (active) player.play(); })
      .catch(() => { if (active) setPhase('error'); });
    return () => {
      active = false;
      subscription.remove();
      Speech.stop();
    };
  }, [player]);

  useEffect(() => {
    if (phase === 'guess' && waitSeconds !== null) {
      const timer = setTimeout(() => setPhase('answer'), waitSeconds * 1000);
      return () => clearTimeout(timer);
    }
    if (phase !== 'answer') return;
    player.pause();
    let timer: ReturnType<typeof setTimeout>;
    let fallback = false;
    function speakAnswer() {
      if (fallback) return;
      fallback = true;
      clearTimeout(timer);
      Speech.speak(prompt, { language: 'vi-VN', rate: 0.85 });
      timer = setTimeout(next, 4500);
    }

    if (source == null) {
      speakAnswer();
      return () => clearTimeout(timer);
    }

    const started = Date.now();
    const subscription = voice.addListener('playbackStatusUpdate', status => {
      if (fallback) return;
      if (status.error) {
        speakAnswer();
      } else if (status.didJustFinish) {
        clearTimeout(timer);
        timer = setTimeout(next, Math.max(900, 4500 - (Date.now() - started)));
      }
    });
    try {
      voice.play();
      timer = setTimeout(() => {
        if (!voice.isLoaded) {
          voice.pause();
          speakAnswer();
        }
      }, 3000);
    } catch {
      speakAnswer();
    }
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [phase, player, voice, prompt, source, next, waitSeconds]);

  async function replay() {
    setPhase('listen');
    try {
      await player.seekTo(0);
      player.play();
    } catch {
      setPhase('error');
    }
  }

  const [photoFailed, setPhotoFailed] = useState(false);
  const revealed = phase === 'answer';
  return (
    <>
      {revealed && sound.photo && !photoFailed ? (
        <Image
          source={{ uri: sound.photo }}
          accessibilityLabel={sound.answer}
          style={local.photo}
          resizeMode="contain"
          onError={() => setPhotoFailed(true)}
        />
      ) : (
        <View style={[local.disc, revealed && { backgroundColor: '#d8e8c4' }]}>
          <Text style={{ fontSize: 94 }}>{revealed ? sound.icon : '👂'}</Text>
        </View>
      )}
      <Text style={styles.prompt}>
        {revealed ? sound.answer : phase === 'error' ? 'Chưa phát được âm thanh' : 'Bé nghe coi, tiếng gì vậy ta?'}
      </Text>
      <View style={styles.row}>
        {!revealed && (
          <Pressable accessibilityRole="button" style={styles.button} onPress={replay}>
            <Text style={styles.label}>Nghe lại</Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          style={local.action}
          onPress={revealed ? next : () => setPhase('answer')}>
          <Text style={local.actionText}>{revealed ? 'Tiếp tục' : 'Xem đáp án'}</Text>
        </Pressable>
      </View>
    </>
  );
}

export default function MysteryScreen() {
  const [timing] = useState(loadTiming);
  const [deck, setDeck] = useState(newGame);
  const [index, setIndex] = useState(0);
  const next = useCallback(() => setIndex(index + 1), [index]);

  return (
    <SafeAreaView style={styles.page}>
      <ScrollView contentContainerStyle={styles.center}>
        <Text style={[styles.title, { textAlign: 'center' }]}>Âm thanh bí ẩn</Text>
        {deck.length === 0 ? (
          <Text style={styles.prompt}>Ba mẹ vô Góc ba mẹ bật hoặc thêm âm thanh cho bé nha!</Text>
        ) : deck[index] ? (
          <Question
            key={index}
            sound={deck[index]}
            next={next}
            waitSeconds={timing.automatic ? timing.seconds : null}
          />
        ) : (
          <>
            <Text style={{ fontSize: 76 }}>🌟</Text>
            <Text style={styles.prompt}>Giỏi quá, mình nghe hết rồi nè!</Text>
            <Pressable accessibilityRole="button" style={local.action} onPress={() => {
              setDeck(newGame());
              setIndex(0);
            }}>
              <Text style={local.actionText}>Chơi lại</Text>
            </Pressable>
          </>
        )}
        <Pressable accessibilityRole="button" style={styles.parent} onPress={() => router.canGoBack() ? router.back() : router.replace('/')}>
          <Text style={styles.hint}>‹  Chọn trò chơi</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  photo: { width: '100%', maxWidth: 440, height: 300, borderRadius: 24 },
  disc: { width: 200, height: 200, borderRadius: 100, backgroundColor: '#f9d9aa', alignItems: 'center', justifyContent: 'center' },
  action: { backgroundColor: '#ffca54', borderRadius: 20, padding: 18 },
  actionText: { color: '#234d42', fontSize: 20, fontWeight: '700' },
});
