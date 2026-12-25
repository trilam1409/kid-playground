import { Directory, File, Paths } from 'expo-file-system';
import { latestFiles, removeItemFiles, saveFile } from './files';

const animals = [
  { id: 'elephant', icon: '🐘', name: 'Voi con', prompt: 'Mình làm voi con nha! Con đưa một tay ra làm cái vòi, đung đưa qua lại nè!' },
  { id: 'rabbit', icon: '🐰', name: 'Thỏ con', prompt: 'Thỏ con ơi, con đưa hai tay lên đầu làm hai cái tai dài nghen!' },
  { id: 'penguin', icon: '🐧', name: 'Chim cánh cụt', prompt: 'Mình làm chim cánh cụt nha! Con đi lạch bạch từng bước nhỏ nè!' },
  { id: 'cat', icon: '🐱', name: 'Mèo con', prompt: 'Mèo con ơi, con đi thiệt nhẹ rồi kêu meo meo nha!' },
  { id: 'bird', icon: '🐦', name: 'Chim non', prompt: 'Chim non ơi, con dang hai tay ra rồi vỗ cánh với ba mẹ nè!' },
];

const customAnimals = new File(Paths.document, 'custom-animals.json');
const photos = new Directory(Paths.document, 'animal-photos');
const voices = new Directory(Paths.document, 'animal-voices');
const delay = new File(Paths.document, 'animal-seconds.txt');

type AnimalInfo = typeof animals[number] & { enabled?: boolean };
export type Animal = AnimalInfo & { voice?: string; photo?: string };

const catalog = new File(Paths.document, 'animals.json');

function animalList(): AnimalInfo[] {
  if (catalog.exists) return JSON.parse(catalog.textSync());
  const custom = customAnimals.exists ? JSON.parse(customAnimals.textSync()) : [];
  return [...animals, ...custom];
}

export function saveAnimals(items: AnimalInfo[]) {
  const entries = items.map(({ id, icon, name, prompt, enabled }) => ({ id, icon, name, prompt, enabled }));
  catalog.write(JSON.stringify(entries));
}

export function addAnimal(name: string, prompt: string, icon = '🐾') {
  const id = 'animal' + Date.now();
  saveAnimals([...animalList(), { id, name, prompt, icon }]);
}

export function loadAnimals(): Animal[] {
  const recordings = latestFiles(voices);
  const pictures = latestFiles(photos);
  return animalList().map(animal => ({
    ...animal,
    voice: recordings.get(animal.id),
    photo: pictures.get(animal.id),
  }));
}

export function saveAnimalPhoto(animal: Animal, uri: string) {
  saveFile(photos, animal.id, uri, animal.photo);
}

export function saveInstruction(animal: Animal, uri: string) {
  saveFile(voices, animal.id, uri, animal.voice);
}

export function loadSeconds() {
  const seconds = delay.exists ? Number(delay.textSync()) : 15;
  return Number.isInteger(seconds) && seconds >= 1 && seconds <= 60 ? seconds : 15;
}

export function saveSeconds(seconds: number) {
  delay.write(String(seconds));
}

export function removeAnimalMedia(id: string, kind: 'photo' | 'voice') {
  removeItemFiles(kind === 'photo' ? photos : voices, id);
}
