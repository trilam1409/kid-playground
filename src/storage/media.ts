import { File, Paths } from 'expo-file-system';
import { removeFiles } from './files';
import { games } from '@/constants/games';

export type Media = {
  enabled?: boolean;
  name: string;
  prompt: string;
  icon: string;
  photo?: string;
  voice?: string;
};
const config = new File(Paths.document, 'games.json');

export function loadMedia(): Media[] {
  const saved: Media[] | { activities: Media[] } = config.exists ? JSON.parse(config.textSync()) : [];
  // Legacy arrays store the six original activities by position.
  if (!Array.isArray(saved)) return saved.activities;
  const defaults = games.map(([icon, name, prompt], index) => ({
    ...saved[index], icon, name, prompt,
  }));
  return [...defaults, ...saved.slice(games.length)];
}

export function saveActivities(activities: Media[]) {
  config.write(JSON.stringify({ activities }));
  return activities;
}

export function addActivity(media: Media[], name: string, prompt: string, icon = '') {
  const next = [...media, { name, prompt, icon }];
  return saveActivities(next);
}

export function saveMedia(media: Media[], index: number, key: 'photo' | 'voice', uri: string) {
  const previous = media[index][key];
  const file = new File(Paths.document, Date.now() + new File(uri).extension);
  new File(uri).copy(file);
  const next = media.map((entry, i) => i === index ? { ...entry, [key]: file.uri } : entry);
  saveActivities(next);
  if (previous) new File(previous).delete();
  return next;
}

export function removeActivityMedia(media: Media[], index: number, kind: 'photo' | 'voice') {
  const next = media.map((item, i) => i === index ? { ...item, [kind]: undefined } : item);
  saveActivities(next);
  removeFiles(media[index][kind]);
  return next;
}
