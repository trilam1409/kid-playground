import { Stack } from 'expo-router';
import { PlayTimeLockProvider } from '@/components/play-time-lock';

export default function RootLayout() {
  return <PlayTimeLockProvider><Stack screenOptions={{ headerShown: false, gestureEnabled: false }} /></PlayTimeLockProvider>;
}
