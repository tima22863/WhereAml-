import { EmergencyNumber, PhraseItem, Place, RouteStep, SavedRoute } from '../types';

export const DEMO_PLACES: Place[] = [
  {
    id: 'metro-central',
    name: 'Метро «Центральна»',
    distanceLabel: '200 м · 3 хв',
    distanceMeters: 200,
    walkMinutes: 3,
    estimatedCostUah: 8,
    landmark: 'Орієнтир: зелена літера М (Майдан / Хрещатик)',
    category: 'Транспорт',
    isSafePoint: true,
    lat: 50.4501,
    lng: 30.5245,
  },
  {
    id: 'pharmacy-247',
    name: 'Аптека 24/7',
    distanceLabel: '350 м · 5 хв',
    distanceMeters: 350,
    walkMinutes: 5,
    estimatedCostUah: 0,
    landmark: 'Орієнтир: біля червоної вивіски на розі Прорізної',
    category: 'Безпека',
    isSafePoint: true,
    lat: 50.4478,
    lng: 30.5205,
  },
  {
    id: 'cafe-puzata',
    name: 'Кафе «Пузата хата»',
    distanceLabel: '500 м · 7 хв',
    distanceMeters: 500,
    walkMinutes: 7,
    estimatedCostUah: 150,
    landmark: 'Орієнтир: вхід з площі біля Бессарабки',
    category: 'Їжа',
    lat: 50.4436,
    lng: 30.5214,
  },
  {
    id: 'station-a',
    name: 'Центральний вокзал · Вхід А',
    distanceLabel: '450 м пішки · 6 хв',
    distanceMeters: 450,
    walkMinutes: 6,
    estimatedCostUah: 0,
    landmark: 'Орієнтир: синя вивіска біля аптеки (пл. Вокзальна)',
    category: 'Транспорт',
    isSafePoint: true,
    lat: 50.4408,
    lng: 30.4896,
  },
  {
    id: 'main-post',
    name: 'Головпоштамт · вул. Хрещатик, 22',
    distanceLabel: '180 м · 2 хв',
    distanceMeters: 180,
    walkMinutes: 2,
    estimatedCostUah: 0,
    landmark: 'Орієнтир: колони та жовта вивіска пошти',
    category: 'Безпека',
    isSafePoint: true,
    lat: 50.4496,
    lng: 30.5234,
  },
];

export const DEFAULT_ROUTE_STEPS: RouteStep[] = [
  {
    id: 'step-1',
    directionIcon: '↑',
    distanceLabel: '150 м',
    instruction: 'Прямуйте вздовж головної площі',
    landmark: 'Орієнтир: колони Головпоштамту праворуч від вас.',
    lat: 50.4496,
    lng: 30.5234,
  },
  {
    id: 'step-2',
    directionIcon: '←',
    distanceLabel: '120 м',
    instruction: 'Поверніть ліворуч',
    landmark: 'Орієнтир: аптека із зеленим хрестом на розі.',
    lat: 50.4478,
    lng: 30.5205,
  },
  {
    id: 'step-3',
    directionIcon: '↑',
    distanceLabel: '200 м',
    instruction: 'Йдіть прямо до підземного переходу',
    landmark: 'Орієнтир: світлий кіоск і зелена літера М.',
    lat: 50.4501,
    lng: 30.5245,
  },
  {
    id: 'step-4',
    directionIcon: '→',
    distanceLabel: '180 м',
    instruction: 'Поверніть праворуч до площі вокзалу',
    landmark: 'Орієнтир: великий годинник на фасаді будівлі.',
    lat: 50.4436,
    lng: 30.506,
  },
  {
    id: 'step-5',
    directionIcon: '↑',
    distanceLabel: '90 м',
    instruction: 'Ви біля Входу А Центрального вокзалу',
    landmark: 'Орієнтир: синя вивіска над автоматичними дверима.',
    lat: 50.4408,
    lng: 30.4896,
  },
];

export const DEFAULT_SAVED_ROUTES: SavedRoute[] = [
  {
    id: 'route-oldtown-station',
    title: 'Старе місто · Вокзал',
    durationLabel: '45 хв',
    distanceLabel: '2.1 км',
    budgetLabel: '~150 ₴',
    updatedLabel: 'Оновлено сьогодні',
    sizeMb: 4.2,
    stopIds: ['station-a', 'pharmacy-247', 'metro-central'],
    steps: DEFAULT_ROUTE_STEPS,
  },
];

export const DEFAULT_BUILDER_STOP_IDS = ['station-a', 'pharmacy-247', 'metro-central'];

export const PHRASE_CARDS: PhraseItem[] = [
  {
    id: 'phrase-metro',
    english: 'Excuse me, where is the nearest metro?',
    phonetic: '[Ікск’юз мі, вер із зе ніерест метро?]',
    ukrainian: 'Вибачте, де найближче метро?',
    contextTag: 'Допомога',
  },
  {
    id: 'phrase-station',
    english: 'Excuse me, how do I get to the central station?',
    phonetic: '[Ікск’юз мі, хау ду ай ґет ту зе сентрал стейшн?]',
    ukrainian: 'Вибачте, як дістатися до центрального вокзалу?',
    contextTag: 'Транспорт',
  },
  {
    id: 'phrase-pharmacy',
    english: 'Please show me the nearest pharmacy.',
    phonetic: '[Пліз шоу мі зе ніерест фармасі]',
    ukrainian: 'Будь ласка, покажіть найближчу аптеку.',
    contextTag: 'Аптека',
  },
  {
    id: 'phrase-help',
    english: 'My phone battery is low. Could you tell me the street name?',
    phonetic: '[Май фоун бетрі із лоу. Куд ю тел мі зе стріт нейм?]',
    ukrainian: 'Телефон майже розряджений. Підкажіть назву цієї вулиці?',
    contextTag: 'Екстрено',
  },
];

export const EMERGENCY_NUMBERS: EmergencyNumber[] = [
  { number: '112', label: 'Єдиний номер екстреної допомоги', note: 'Поліція, медики, рятувальники (працює без SIM-балансу)' },
  { number: '102', label: 'Поліція', note: 'Якщо загубилися або потрібна допомога патруля' },
  { number: '103', label: 'Екстрена медична допомога', note: 'Швидка допомога 24/7' },
];
