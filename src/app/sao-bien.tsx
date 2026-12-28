import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { TimedGameBack } from '@/components/timed-game-back';
import { scene } from '@/sea/scene';

const source = { html: scene };

export default function SeaStar() {
  const [active, setActive] = useState(false);
  useFocusEffect(useCallback(() => {
    setActive(true);
    return () => setActive(false);
  }, []));

  return <View style={{ flex: 1, backgroundColor: '#75ddd6' }}>
    {active && (Platform.OS === 'web'
      ? <iframe title="Sao biển đi dạo" srcDoc={scene} style={{ border: 0, width: '100%', height: '100%' }} />
      : <WebView source={source} originWhitelist={['*']} scrollEnabled={false} />)}
    <TimedGameBack testIDPrefix="sea" backLabel="Về menu"
      onBack={() => router.canGoBack() ? router.back() : router.replace('/')} />
  </View>;
}
