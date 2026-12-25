import { File, Paths } from 'expo-file-system';
import { games } from '@/constants/games';

export type Media = { photo?: string; voice?: string };
const config = new File(Paths.document, 'games.json');

export function loadMedia(): Media[] {
  return config.exists ? JSON.parse(config.textSync()) : games.map(() => ({}));
}

export function saveMedia(media: Media[], index: number, key: keyof Media, uri: string) {
  const previous = media[index][key];
  const file = new File(Paths.document, Date.now() + new File(uri).extension);
  new File(uri).copy(file);
  const next = media.map((entry, i) => i === index ? { ...entry, [key]: file.uri } : entry);
  config.write(JSON.stringify(next));
  if (previous) new File(previous).delete();
  return next;
}
