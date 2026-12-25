import { useEffect } from 'react';
import * as Speech from 'expo-speech';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { games } from '@/constants/games';
import type { Media } from '@/storage/media';

export function useGameAudio(media: Media[]) {
  const player = useAudioPlayer(null);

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

  return { play, silence };
}
