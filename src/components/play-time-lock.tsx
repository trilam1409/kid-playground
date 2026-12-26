import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, BackHandler, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { File, Paths } from 'expo-file-system';

type LockState = { minutes: number; deadline: number | null };
type LockContextValue = LockState & { enabled: boolean; setMinutes: (minutes: number) => void; setEnabled: (enabled: boolean) => void };
const DEFAULT_STATE: LockState = { minutes: 10, deadline: null };
const KEY = 'play-time-lock';
const LockContext = createContext<LockContextValue | null>(null);

function readState(): LockState {
  try {
    const raw = Platform.OS === 'web' ? globalThis.localStorage?.getItem(KEY) : (() => {
      const file = new File(Paths.document, 'play-time-lock.json');
      return file.exists ? file.textSync() : null;
    })();
    if (!raw) return DEFAULT_STATE;
    const saved = JSON.parse(raw);
    return {
      minutes: Number.isInteger(saved.minutes) && saved.minutes >= 1 && saved.minutes <= 180 ? saved.minutes : 10,
      deadline: typeof saved.deadline === 'number' && Number.isFinite(saved.deadline) ? saved.deadline : null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function writeState(state: LockState) {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, JSON.stringify(state));
    else new File(Paths.document, 'play-time-lock.json').write(JSON.stringify(state));
  } catch {
    console.warn('Không thể lưu cài đặt khóa giờ chơi');
  }
}

export function PlayTimeLockProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LockState>(readState);
  const [now, setNow] = useState(Date.now);
  const [holding, setHolding] = useState(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const locked = state.deadline !== null && now >= state.deadline;

  const update = useCallback((next: LockState) => {
    writeState(next);
    setState(next);
    setNow(Date.now());
  }, []);
  const cancelHold = useCallback(() => {
    if (holdTimer.current) clearTimeout(holdTimer.current);
    holdTimer.current = null;
    setHolding(false);
  }, []);

  useEffect(() => {
    if (state.deadline === null) return;
    const check = () => setNow(Date.now());
    const interval = setInterval(check, 1000);
    const subscription = AppState.addEventListener('change', next => {
      check();
      if (next !== 'active') cancelHold();
    });
    return () => { clearInterval(interval); subscription.remove(); };
  }, [state.deadline, cancelHold]);
  useEffect(() => {
    if (!locked) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => back.remove();
  }, [locked]);
  useEffect(() => () => { if (holdTimer.current) clearTimeout(holdTimer.current); }, []);

  const setMinutes = (minutes: number) => {
    const nextMinutes = Math.max(1, Math.min(180, Math.round(minutes)));
    update({ minutes: nextMinutes, deadline: state.deadline === null ? null : Date.now() + nextMinutes * 60000 });
  };
  const setEnabled = (enabled: boolean) => update({ ...state, deadline: enabled ? Date.now() + state.minutes * 60000 : null });
  const startHold = () => {
    cancelHold();
    setHolding(true);
    holdTimer.current = setTimeout(() => {
      holdTimer.current = null;
      setHolding(false);
      update({ ...state, deadline: null });
    }, 3000);
  };

  return <LockContext.Provider value={{ ...state, enabled: state.deadline !== null, setMinutes, setEnabled }}>
    {children}
    <Modal visible={locked} animationType="fade" presentationStyle="fullScreen" onRequestClose={() => {}}>
      <View style={styles.screen} accessibilityViewIsModal>
        <Text style={styles.moon}>🌙</Text>
        <Text style={styles.title}>Đến giờ nghỉ rồi!</Text>
        <Text style={styles.message}>Mình cùng nghỉ ngơi một chút nhé.</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Nhấn giữ 3 giây để mở khóa" onPressIn={startHold} onPressOut={cancelHold}
          style={({ pressed }) => [styles.unlock, pressed && styles.unlockPressed]}>
          <Text style={styles.unlockText}>{holding ? 'Tiếp tục giữ nhé…' : '🔒 Nhấn giữ để mở khóa'}</Text>
        </Pressable>
        <Text style={styles.hint}>Ba mẹ nhấn giữ nút trong 3 giây</Text>
      </View>
    </Modal>
  </LockContext.Provider>;
}

export function usePlayTimeLock() {
  const context = useContext(LockContext);
  if (!context) throw new Error('PlayTimeLockProvider is missing');
  return context;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#d9eee9', alignItems: 'center', justifyContent: 'center', padding: 28, gap: 20 },
  moon: { fontSize: 90 },
  title: { color: '#234d42', fontSize: 40, fontWeight: '700', textAlign: 'center' },
  message: { color: '#36554d', fontSize: 23, textAlign: 'center' },
  unlock: { backgroundColor: '#285c4c', borderRadius: 24, paddingVertical: 19, paddingHorizontal: 30, marginTop: 24 },
  unlockPressed: { backgroundColor: '#427b69' },
  unlockText: { color: '#fff', fontSize: 21, fontWeight: '700', textAlign: 'center' },
  hint: { color: '#53675f', fontSize: 16, textAlign: 'center' },
});
