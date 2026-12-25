import { useEffect } from 'react';
import { cucTran } from '@/constants/cuc-tran';
import * as Speech from 'expo-speech';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import type { Media } from '@/storage/media';

export function useGameAudio(media: Pick<Media, 'voice' | 'prompt'>[]) {
  const player = useAudioPlayer(null);
  const success = useAudioPlayer(require('../../assets/success.wav'));

  useEffect(() => () => { Speech.stop(); }, []);

  function silence() {
    player.pause();
    success.pause();
    Speech.stop();
  }

  async function play(id: number) {
    silence();
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    const { voice: recording, prompt } = media[id];
    const voice = recording ?? cucTran(prompt);
    if (voice != null) {
      player.replace(voice);
      player.play();
    } else {
      Speech.speak(prompt, { language: 'vi-VN', rate: 0.85 });
    }
  }

  function celebrate() {
    silence();
    success.seekTo(0).then(() => success.play());
  }

  return { play, celebrate, silence };
}
