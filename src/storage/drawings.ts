import { Directory, File, Paths } from 'expo-file-system';

function drawingsDirectory() {
  return new Directory(Paths.document, 'drawings');
}

export async function saveDrawing(dataUrl: string) {
  const prefix = 'data:image/png;base64,';
  if (!dataUrl.startsWith(prefix)) throw new Error('Invalid drawing format');

  const directory = drawingsDirectory();
  directory.create({ idempotent: true });
  const file = new File(directory, `tranh-${Date.now()}.png`);
  file.create();
  try {
    await file.write(dataUrl.slice(prefix.length), { encoding: 'base64' });
  } catch (error) {
    if (file.exists) file.delete();
    throw error;
  }
}

export function listDrawings() {
  const directory = drawingsDirectory();
  if (!directory.exists) return [];
  return directory.list().flatMap(item =>
    item instanceof File && /^tranh-\d+\.png$/.test(item.name) && item.size
      ? [item.uri]
      : [],
  ).sort((a, b) => b.localeCompare(a));
}
