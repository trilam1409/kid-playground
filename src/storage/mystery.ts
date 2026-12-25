import { latestFiles, removeItemFiles, removeFiles, saveFile } from './files';
import { Directory, File, Paths } from 'expo-file-system';

export type Mystery = { enabled?: boolean; id: string; voice?: string; photo?: string; answer: string; icon: string; source: number | string };

const sounds: Mystery[] = [
  { id: 'knock', answer: 'Tiếng gõ cửa', icon: '🚪', source: require('../../assets/mystery/knock.wav') },
  { id: 'bell', answer: 'Tiếng chuông xe đạp', icon: '🚲', source: require('../../assets/mystery/bell.wav') },
  { id: 'clock', answer: 'Tiếng đồng hồ tích tắc', icon: '⏰', source: require('../../assets/mystery/clock.wav') },
  { id: 'drops', answer: 'Tiếng nước nhỏ giọt', icon: '💧', source: require('../../assets/mystery/drops.wav') },
  { id: 'horn', answer: 'Tiếng kèn xe hơi', icon: '🚗', source: require('../../assets/mystery/horn.wav') },
];

const folder = new Directory(Paths.document, 'mystery');

const answerFolders = {
  voice: new Directory(Paths.document, 'mystery-answers'),
  photo: new Directory(Paths.document, 'mystery-photos'),
};

export function saveAnswer(sound: Mystery, kind: keyof typeof answerFolders, uri: string) {
  const directory = answerFolders[kind];
  saveFile(directory, sound.id, uri, sound[kind]);
}

const catalog = new File(Paths.document, 'sounds.json');
type SoundEntry = Pick<Mystery, 'id' | 'answer' | 'icon' | 'enabled'> & { filename?: string };

export function saveSounds(items: Mystery[]) {
  const entries = items.map(({ id, answer, icon, source, enabled }) => ({
    id, answer, icon, enabled,
    filename: typeof source === 'string' ? new File(source).name : undefined,
  }));
  catalog.write(JSON.stringify(entries));
}

export function saveSound(uri: string, answer: string, icon: string, existing?: Mystery) {
  folder.create({ idempotent: true });
  const items = loadSounds();
  const recording = new File(uri);
  if (!recording.size) throw new Error('Empty sound');
  const id = existing?.id ?? String(Date.now());
  const target = new File(folder, 'clue-' + Date.now() + recording.extension);
  recording.copy(target);
  const sound = { id, answer, enabled: existing?.enabled, icon, source: target.uri };
  if (existing) saveSounds(items.map(item => item.id === id ? sound : item));
  else saveSounds([...items, sound]);
  removeFiles(existing?.source);
  return id;
}

function soundList(): Mystery[] {
  if (catalog.exists) {
    const entries: SoundEntry[] = JSON.parse(catalog.textSync());
    return entries.map(({ id, answer, icon, filename, enabled }) => {
      // Bundled asset numbers can change between builds.
      const source = filename ? new File(folder, filename).uri : sounds.find(item => item.id === id)?.source;
      if (source === undefined) throw new Error('Unknown sound: ' + id);
      return { id, answer, icon, source, enabled };
    });
  }
  const deck = [...sounds];
  if (folder.exists) {
    for (const file of folder.list()) {
      if (!(file instanceof File)) continue;
      const match = file.name.match(/^(\d+)-(.+)\.[^.]+$/);
      if (match) deck.push({ id: match[1], answer: decodeURIComponent(match[2]), icon: '🎙️', source: file.uri });
    }
  }
  return deck;
}

export function loadSounds() {
  const deck = soundList();
  const voices = latestFiles(answerFolders.voice);
  const photos = latestFiles(answerFolders.photo);
  return deck.map(sound => ({
    ...sound,
    voice: voices.get(sound.id),
    photo: photos.get(sound.id),
  }));
}

export function newGame() {
  const deck = loadSounds().filter(sound => sound.enabled !== false);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const timingFile = new File(Paths.document, 'mystery-timing.json');
export type Timing = { automatic: boolean; seconds: number };

export function loadTiming(): Timing {
  if (timingFile.exists) {
    try {
      const timing = JSON.parse(timingFile.textSync());
      if (typeof timing.automatic === 'boolean' && Number.isSafeInteger(timing.seconds) && timing.seconds > 0) {
        return timing;
      }
    } catch {
      // Use the original delay if the saved preferences are unreadable.
    }
  }
  return { automatic: true, seconds: 6 };
}

export function saveTiming(timing: Timing) {
  timingFile.write(JSON.stringify(timing));
}

export function removeAnswerMedia(id: string, kind: keyof typeof answerFolders) {
  removeItemFiles(answerFolders[kind], id);
}
