import { Directory, File, Paths } from 'expo-file-system';

export function saveFile(directory: Directory, id: string, uri: string, previousUri?: string) {
  directory.create({ idempotent: true });
  const source = new File(uri);
  if (!source.size) throw new Error('Empty media file');
  const target = new File(directory, id + '-' + Date.now() + source.extension);
  source.copy(target);
  if (previousUri) {
    const previous = new File(previousUri);
    if (previous.exists) previous.delete();
  }
}

export function latestFiles(directory: Directory) {
  const files = new Map<string, string>();
  if (!directory.exists) return files;
  for (const file of directory.list()) {
    if (!(file instanceof File)) continue;
    const id = file.name.split('-')[0];
    if (file.uri > (files.get(id) ?? '')) files.set(id, file.uri);
  }
  return files;
}

export function removeFiles(...uris: (string | number | undefined)[]) {
  for (const uri of uris) {
    if (typeof uri !== 'string' || !uri.startsWith(Paths.document.uri)) continue;
    try {
      const file = new File(uri);
      if (file.exists) file.delete();
    } catch {
      // The list is already saved. A cleanup failure must not undo the change.
      console.warn('Could not remove an unused game file');
    }
  }
}

export function removeItemFiles(directory: Directory, id: string) {
  if (!directory.exists) return;
  // Older versions of the same file must not reappear on the next load.
  for (const file of directory.list()) {
    if (file instanceof File && file.name.startsWith(id + '-')) file.delete();
  }
}
