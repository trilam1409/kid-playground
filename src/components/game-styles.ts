import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff9ee' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 32 },
  title: { fontWeight: '700', color: '#234d42', fontSize: 40 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 18 },
  card: { borderRadius: 32, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  prompt: { fontSize: 28, color: '#36554d', textAlign: 'center', maxWidth: 600 },
  button: { backgroundColor: '#285c4c', borderRadius: 20, padding: 18 },
  label: { color: 'white', fontSize: 20, fontWeight: '600' },
  parent: { alignSelf: 'center', padding: 24 },
  hint: { fontSize: 17, color: '#53675f' },
});
