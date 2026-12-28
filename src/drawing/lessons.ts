export const paper = '#F2EBDD';
export const graphite = '#30343B';
export const guideInk = '#8A8073';

export const drawingModes = [
  { id: 'blank', label: 'Trang trống' },
  { id: 'trace', label: 'Tô theo nét mờ' },
  { id: 'reference', label: 'Nhìn mẫu rồi vẽ' },
  { id: 'finish', label: 'Vẽ tiếp' },
] as const;

type DrawingLesson = {
  id: string;
  label: string;
  models: readonly {
    id: string;
    label: string;
    steps: readonly string[];
    accent?: { path: string; color: string };
  }[];
};

const drawingLessons: readonly DrawingLesson[] = [
  {
    id: 'lines',
    label: 'Nét đầu tiên',
    models: [
      {
        id: 'straight',
        label: 'Nét thẳng',
        steps: ['M 12 50 H 50', 'M 50 50 H 88'],
      },
      {
        id: 'curve',
        label: 'Nét cong',
        steps: ['M 12 69 Q 31 31 50 50', 'M 50 50 Q 69 69 88 31'],
      },
    ],
  },
  {
    id: 'shapes',
    label: 'Hình đầu tiên',
    models: [
      {
        id: 'circle',
        label: 'Hình tròn',
        steps: ['M 50 14 A 36 36 0 0 1 50 86', 'M 50 86 A 36 36 0 0 1 50 14'],
      },
      {
        id: 'balloon',
        label: 'Bóng bay',
        steps: [
          'M 50 10 C 80 10 82 49 50 63',
          'M 50 63 C 18 49 20 10 50 10',
          'M 50 63 Q 38 73 50 88',
        ],
      },
      {
        id: 'sun',
        label: 'Mặt trời',
        steps: [
          'M 50 26 A 24 24 0 1 1 50 74 A 24 24 0 1 1 50 26 Z',
          'M 50 10 V 18',
          'M 82 50 H 90',
          'M 50 82 V 90',
          'M 10 50 H 18',
        ],
      },
    ],
  },
];

const finishLessons: readonly DrawingLesson[] = [
  ...drawingLessons,
  {
    id: 'open-starter',
    label: 'Một nét gợi mở',
    models: [
      {
        id: 'starter-curve',
        label: 'Nét cong tự do',
        steps: ['M 24 55 Q 52 74 76 43'],
      },
    ],
  },
];

const referenceLessons: readonly DrawingLesson[] = [
  {
    id: 'favorites',
    label: 'Bé thích',
    models: [
      {
        id: 'train',
        label: 'Metro số 1',
        steps: [
          'M 7 25 H 93 M 46 46 L 58 35 L 51 25',
          'M 9 62 V 52 Q 9 46 16 46 H 79 Q 86 46 89 52 L 94 62 Q 96 70 88 70 H 16 Q 9 70 9 62 Z',
          'M 34 46 V 70 M 61 46 V 70 M 17 54 H 26 M 42 54 H 53 M 68 54 H 74 M 82 53 L 87 59',
          'M 17 76 H 26 M 43 76 H 52 M 70 76 H 79',
        ],
        accent: { path: 'M 14 63 H 29 M 39 63 H 56 M 66 63 H 89', color: '#2561A3' },
      },
      {
        id: 'cat',
        label: 'Mèo con',
        steps: [
          'M 21 47 L 20 20 L 39 36 Q 50 33 61 36 L 80 20 L 79 47 C 100 87 0 87 21 47 Z',
          'M 38 53 h .1 M 62 53 h .1',
          'M 46 63 Q 50 69 54 63',
        ],
      },
      {
        id: 'fish',
        label: 'Cá con',
        steps: [
          'M 10 50 Q 38 13 72 50 Q 38 87 10 50 Z',
          'M 72 50 L 90 35 V 65 Z',
          'M 30 46 h .1',
        ],
      },
      {
        id: 'rabbit',
        label: 'Thỏ con',
        steps: [
          'M 18 62 Q 19 49 33 43 Q 20 14 31 11 Q 43 9 46 39 Q 50 38 54 39 Q 57 9 69 11 Q 80 14 67 43 Q 81 49 82 62 C 87 91 13 91 18 62 Z',
          'M 38 57 h .1 M 62 57 h .1',
          'M 46 66 Q 50 72 54 66',
        ],
      },
    ],
  },
];

export type DrawingMode = (typeof drawingModes)[number]['id'];

export function getDrawingLessons(mode: DrawingMode) {
  if (mode === 'reference') return referenceLessons;
  if (mode === 'finish') return finishLessons;
  return drawingLessons;
}

export function getDrawingSession(modeId?: string, lessonId?: string, modelId?: string) {
  const mode = drawingModes.find(item => item.id === modeId)?.id ?? 'blank';
  const lessons = getDrawingLessons(mode);
  const lesson = lessons.find(item => item.id === lessonId) ?? lessons[0];
  const model = lesson.models.find(item => item.id === modelId) ?? lesson.models[0];
  return { mode, lesson, model: mode === 'blank' ? null : model };
}
