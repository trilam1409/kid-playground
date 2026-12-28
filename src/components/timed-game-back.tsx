import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HOLD_MS = 2000;
const VISIBLE_MS = 5000;

type TimedGameBackProps = {
  testIDPrefix: string;
  backLabel: string;
  onBack: () => void;
  onVisibilityChange?: (visible: boolean) => void;
};

export function TimedGameBack({ testIDPrefix, backLabel, onBack, onVisibilityChange }: TimedGameBackProps) {
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(true);
  const [holding, setHolding] = useState(false);
  const [progress] = useState(() => new Animated.Value(0));
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const position = { top: insets.top + 8, left: insets.left + 14 };

  const cancelHold = useCallback(() => {
    progress.stopAnimation();
    progress.setValue(0);
    setHolding(false);
  }, [progress]);

  const showBack = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    cancelHold();
    setVisible(true);
    onVisibilityChange?.(true);
    hideTimer.current = setTimeout(() => {
      setVisible(false);
      onVisibilityChange?.(false);
    }, VISIBLE_MS);
  }, [cancelHold, onVisibilityChange]);

  useFocusEffect(useCallback(() => {
    showBack();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      cancelHold();
    };
  }, [cancelHold, showBack]));

  function startHold() {
    setHolding(true);
    progress.setValue(0);
    Animated.timing(progress, { toValue: 1, duration: HOLD_MS, useNativeDriver: true }).start();
  }

  if (visible) {
    return (
      <Pressable key="back" testID={`${testIDPrefix}-back`} accessibilityRole="button" accessibilityLabel={backLabel}
        onPress={onBack} style={[styles.back, position]}>
        <Text style={styles.arrow}>←</Text>
      </Pressable>
    );
  }

  return (
    <Pressable key="reveal" testID={`${testIDPrefix}-reveal-back`} accessibilityRole="button"
      accessibilityLabel={`Hiện nút ${backLabel.toLowerCase()}`}
      accessibilityHint={`Nhấn giữ hai giây để hiện nút ${backLabel.toLowerCase()}`}
      accessibilityActions={[{ name: 'activate' }]}
      onAccessibilityAction={event => { if (event.nativeEvent.actionName === 'activate') showBack(); }}
      onPressIn={startHold} onPressOut={cancelHold} onLongPress={showBack} delayLongPress={HOLD_MS}
      style={[styles.reveal, position]}>
      {holding && <Animated.View pointerEvents="none" style={[styles.progress, {
        transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) }],
      }]} />}
      <Text style={styles.revealArrow}>←</Text>
      <Text style={styles.revealLabel}>GIỮ</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: {
    position: 'absolute', width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff3cd', borderWidth: 2, borderColor: '#21746b',
  },
  reveal: {
    position: 'absolute', width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#fff3cddd', borderWidth: 2, borderColor: '#21746b', opacity: .3,
  },
  progress: { position: 'absolute', width: 48, height: 48, borderRadius: 24, backgroundColor: '#75ddd6' },
  revealArrow: { fontSize: 24, color: '#145e59', lineHeight: 26 },
  revealLabel: { fontSize: 10, fontWeight: 'bold', color: '#145e59', lineHeight: 12 },
  arrow: { fontSize: 32, color: '#145e59', lineHeight: 38 },
});
