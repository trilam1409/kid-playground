import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { BackHandler, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { TimedGameBack } from '@/components/timed-game-back';
import { drawingBoard } from '@/drawing/board';
import { getDrawingSession, paper } from '@/drawing/lessons';
import { saveDrawing } from '@/storage/drawings';

export default function DrawingScreen() {
  const { mode, lesson, model } = useLocalSearchParams<{mode?: string; lesson?: string; model?: string}>();
  const source = useMemo(() => ({ html: drawingBoard(getDrawingSession(mode, lesson, model)) }), [mode, lesson, model]);
  const board = useRef<WebView<object>>(null);
  const webBoard = useRef<HTMLIFrameElement>(null);
  const backVisible = useRef(true);

  const syncSaveVisibility = useCallback((visible: boolean) => {
    backVisible.current = visible;
    if (Platform.OS === 'web') {
      const save = webBoard.current?.contentDocument?.getElementById('save');
      if (save) save.hidden = !visible;
    } else {
      board.current?.injectJavaScript(`var saveButton = document.getElementById('save'); if (saveButton) saveButton.hidden = ${!visible}; true;`);
    }
  }, []);

  function showSaveOnLoad() {
    syncSaveVisibility(backVisible.current);
  }

  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => back.remove();
  }, []));

  function returnToSetup() {
    if (router.canGoBack()) router.back();
    else router.replace('/drawing-setup');
  }

  async function handleSave(event: WebViewMessageEvent) {
    const target = board.current;
    let saved = false;
    try {
      await saveDrawing(event.nativeEvent.data);
      saved = true;
    } catch {
      // Let the board offer a retry.
    }
    if (target && target === board.current) {
      target.injectJavaScript(`window.saveDrawingResult?.(${saved}); true;`);
    }
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.screen}>
        {Platform.OS === 'web'
          ? <iframe ref={webBoard} title="Bàn vẽ của bé" srcDoc={source.html} onLoad={showSaveOnLoad}
              style={{ border: 0, width: '100%', flex: 1, minHeight: 0 }} />
          : <WebView<object> ref={board} source={source} originWhitelist={['*']} onMessage={handleSave} onLoad={showSaveOnLoad}
              scrollEnabled={false} bounces={false} overScrollMode="never" style={styles.screen} />}
      </SafeAreaView>
      <TimedGameBack testIDPrefix="drawing" backLabel="Quay lại phần thiết lập"
        onBack={returnToSetup} onVisibilityChange={syncSaveVisibility} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: paper },
});
