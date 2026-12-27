import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { scene } from '@/sea/scene';

const source = { html: scene };
const HOLD_MS = 2000;
const VISIBLE_MS = 5000;
export default function SeaStar() {
  const insets = useSafeAreaInsets();
  const [active, setActive] = useState(false);
  const [backVisible, setBackVisible] = useState(true);
  const [holding, setHolding] = useState(false);
  const [progress] = useState(() => new Animated.Value(0));
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showBack = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    setHolding(false);
    progress.stopAnimation();
    progress.setValue(0);
    setBackVisible(true);
    hideTimer.current = setTimeout(() => setBackVisible(false), VISIBLE_MS);
  }, [progress]);
  useFocusEffect(useCallback(() => {
    setActive(true);
    showBack();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      progress.stopAnimation();
      progress.setValue(0);
      setHolding(false);
      setActive(false);
    };
  }, [progress, showBack]));
  const startHold = () => {
    setHolding(true);
    progress.setValue(0);
    Animated.timing(progress, {toValue: 1, duration: HOLD_MS, useNativeDriver: true}).start();
  };
  const cancelHold = () => {
    progress.stopAnimation();
    progress.setValue(0);
    setHolding(false);
  };
  return <View style={{flex: 1, backgroundColor: '#75ddd6'}}>
    {active && (Platform.OS === 'web'
      ? <iframe title="Sao biển đi dạo" srcDoc={scene} style={{border: 0, width: '100%', height: '100%'}} />
      : <WebView source={source} originWhitelist={['*']} scrollEnabled={false} />)}
    {backVisible
      ? <Pressable testID="sea-back" accessibilityRole="button" accessibilityLabel="Về menu" onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
          style={[styles.back, {top: insets.top + 8, left: insets.left + 14}]}>
          <Text style={styles.arrow}>←</Text>
        </Pressable>
      : <Pressable testID="sea-reveal-back" accessibilityRole="button" accessibilityLabel="Hiện nút về menu"
          accessibilityHint="Nhấn giữ hai giây để hiện nút về menu" accessibilityActions={[{name: 'activate'}]}
          onAccessibilityAction={event => { if (event.nativeEvent.actionName === 'activate') showBack(); }}
          onPressIn={startHold} onPressOut={cancelHold} onLongPress={showBack} delayLongPress={HOLD_MS}
          style={[styles.reveal, {top: insets.top + 8, left: insets.left + 14}]}>
          {holding && <Animated.View pointerEvents="none" style={[styles.progress, {transform: [{scale: progress.interpolate({inputRange: [0, 1], outputRange: [0.2, 1]})}]}]} />}
          <Text style={styles.revealArrow}>←</Text>
          <Text style={styles.revealLabel}>GIỮ</Text>
        </Pressable>}
  </View>;
}
const styles = StyleSheet.create({
  back: {position:'absolute', width:56, height:56, borderRadius:28, alignItems:'center', justifyContent:'center', backgroundColor:'#fff3cd', borderWidth:2, borderColor:'#21746b'},
  reveal: {position:'absolute', width:56, height:56, borderRadius:28, alignItems:'center', justifyContent:'center', backgroundColor:'#fff3cddd', borderWidth:2, borderColor:'#21746b', opacity:.3},
  progress: {position:'absolute', width:48, height:48, borderRadius:24, backgroundColor:'#75ddd6'},
  revealArrow: {fontSize:24, color:'#145e59', lineHeight:26},
  revealLabel: {fontSize:10, fontWeight:'bold', color:'#145e59', lineHeight:12},
  arrow: {fontSize:32, color:'#145e59', lineHeight:38},
});
