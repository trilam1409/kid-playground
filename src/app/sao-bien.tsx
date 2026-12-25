import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { scene } from '@/sea/scene';

const source = { html: scene };
export default function SeaStar() {
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState(false);
  useFocusEffect(useCallback(() => {
    setActive(true);
    return () => setActive(false);
  }, []));
  return <View style={{flex: 1, backgroundColor: '#75ddd6'}}>
    {active && (Platform.OS === 'web'
      ? <iframe title="Sao biển đi dạo" srcDoc={scene} style={{border: 0, width: '100%', height: '100%'}} />
      : <WebView source={source} originWhitelist={['*']} scrollEnabled={false} />)}
    <Pressable testID="sea-back" accessibilityRole="button" accessibilityLabel="Về menu" onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
      style={[styles.back, {top: insets.top + 8, left: insets.left + 14}]}>
      <Text style={styles.arrow}>←</Text>
    </Pressable>
  </View>;
}
const styles = StyleSheet.create({
  back: {position:'absolute', width:56, height:56, borderRadius:28, alignItems:'center', justifyContent:'center', backgroundColor:'#fff3cd', borderWidth:2, borderColor:'#21746b'},
  arrow: {fontSize:32, color:'#145e59', lineHeight:38},
});
