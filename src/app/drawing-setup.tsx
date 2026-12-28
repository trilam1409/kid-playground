import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { drawingModes, getDrawingLessons, getDrawingSession, graphite, paper, type DrawingMode } from '@/drawing/lessons';
import { listDrawings } from '@/storage/drawings';

type Choice = { id: string; label: string };

function Choices<T extends Choice>({ label, items, selected, onSelect }: {
  label: string;
  items: readonly T[];
  selected: string;
  onSelect: (item: T) => void;
}) {
  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={styles.groupLabel}>{label}</Text>
      <View style={styles.options}>
        {items.map(item => (
          <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: item.id === selected }}
            onPress={() => onSelect(item)} style={[styles.choice, item.id === selected && styles.selected]}>
            <Text style={styles.label}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function DrawingSetup() {
  const [mode, setMode] = useState<DrawingMode>('blank');
  const [guidedChoice, setGuidedChoice] = useState<{ lesson?: string; model?: string }>({});
  const [referenceModel, setReferenceModel] = useState<string>();
  const [drawings, setDrawings] = useState<string[]>([]);
  const reference = mode === 'reference';
  const lessons = getDrawingLessons(mode);
  const { lesson, model } = reference
    ? getDrawingSession(mode, undefined, referenceModel)
    : getDrawingSession(mode, guidedChoice.lesson, guidedChoice.model);

  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'web') {
      try {
        setDrawings(listDrawings());
      } catch {
        setDrawings([]);
      }
    }
  }, []));

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.panel}>
          <Pressable accessibilityRole="button" onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
            style={styles.back}>
            <Text style={styles.label}>← Về menu</Text>
          </Pressable>
          <Text accessibilityRole="header" style={styles.title}>Dành cho người lớn</Text>
          <Choices label="Chế độ vẽ" items={drawingModes} selected={mode} onSelect={item => setMode(item.id)} />
          {model && <>
            {lessons.length > 1 && <Choices label="Bài tập" items={lessons} selected={lesson.id}
              onSelect={item => setGuidedChoice({ lesson: item.id })} />}
            <Choices label="Hình mẫu" items={lesson.models} selected={model.id} onSelect={item => {
              if (reference) setReferenceModel(item.id);
              else setGuidedChoice({ lesson: lesson.id, model: item.id });
            }} />
          </>}
          <Pressable accessibilityRole="button"
            onPress={() => router.push({ pathname: '/drawing', params: model ? { mode, lesson: lesson.id, model: model.id } : { mode } })}
            style={styles.start}>
            <Text style={styles.startLabel}>Bắt đầu</Text>
          </Pressable>
          {drawings.length > 0 && <View style={styles.group}>
            <Text accessibilityRole="header" style={styles.groupLabel}>Tranh đã lưu</Text>
            <ScrollView horizontal contentContainerStyle={styles.options}>
              {drawings.map((uri, i) => <Image key={uri} source={{ uri }} resizeMode="contain" style={styles.thumbnail}
                accessible accessibilityLabel={`Tranh đã lưu ${i + 1}`} />)}
            </ScrollView>
          </View>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: paper },
  scroll: { padding: 20, alignItems: 'center' },
  panel: { width: '100%', maxWidth: 720, gap: 14 },
  title: { fontSize: 30, fontWeight: '700', color: graphite },
  group: { gap: 8 },
  groupLabel: { fontSize: 18, fontWeight: '700', color: graphite },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  back: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' },
  choice: {
    minHeight: 46, justifyContent: 'center', borderRadius: 14, borderWidth: 2, borderColor: '#C8BDAA',
    backgroundColor: '#FFF9EE', paddingHorizontal: 14, paddingVertical: 8,
  },
  selected: { borderColor: '#285C4C', backgroundColor: '#D8E8C4' },
  label: { fontSize: 16, fontWeight: '600', color: graphite },
  start: {
    alignSelf: 'flex-start', justifyContent: 'center', minHeight: 48, paddingHorizontal: 28,
    borderRadius: 16, backgroundColor: '#285C4C',
  },
  startLabel: { color: 'white', fontSize: 20, fontWeight: '700' },
  thumbnail: { width: 150, height: 100, backgroundColor: '#FFF9EE', borderRadius: 12 },
});
