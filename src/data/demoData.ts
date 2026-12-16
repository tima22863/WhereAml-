import { EmergencyNumber, PhraseItem, Place, RouteStep, SavedRoute } from '../types';
import { ZHYTOMYR_PLACES } from './zhytomyrPlaces';

export const ZHYTOMYR_CENTER = { lat: 50.2565, lng: 28.6665 };

export const DEMO_PLACES: Place[] = ZHYTOMYR_PLACES;

export const DEFAULT_ROUTE_STEPS: RouteStep[] = [
  {
    id: 'zh-step-1',
    directionIcon: '↑',
    distanceLabel: '300 м',
    instruction: 'Прямуйте від Майдану Соборного до вул. Михайлівської',
    landmark: 'Орієнтир: Головпоштамт позаду, попереду пішохідна бруківка.',
    lat: 50.2557,
    lng: 28.6626,
  },
  {
    id: 'zh-step-2',
    directionIcon: '←',
    distanceLabel: '650 м',
    instruction: 'Вийдіть на вул. Київську біля ЦУМу',
    landmark: 'Орієнтир: велика вивіска ЦУМ Житомир та зупинка транспорту.',
    lat: 50.2598,
    lng: 28.6681,
  },
  {
    id: 'zh-step-3',
    directionIcon: '↑',
    distanceLabel: '1.1 км',
    instruction: 'Рухайтесь прямо по вул. Київській до ТРЦ «Глобал UA»',
    landmark: 'Орієнтир: Аптека 24/7 із зеленим хрестом праворуч.',
    lat: 50.2654,
    lng: 28.6819,
  },
  {
    id: 'zh-step-4',
    directionIcon: '→',
    distanceLabel: '480 м',
    instruction: 'Поверніть до Привокзальної площі',
    landmark: 'Орієнтир: головна будівля Залізничного вокзалу Житомира.',
    lat: 50.2649,
    lng: 28.6884,
  },
];

export const IT_STEP_ROUTE_STEPS: RouteStep[] = [
  {
    id: 'itstep-step-1',
    directionIcon: '↑',
    distanceLabel: '220 м',
    instruction: 'Почніть від Майдану Соборного вздовж вул. Перемоги',
    landmark: 'Орієнтир: Головпоштамт позаду, рухайтесь у бік Майдану Перемоги.',
    lat: 50.2547,
    lng: 28.6587,
  },
  {
    id: 'itstep-step-2',
    directionIcon: '↑',
    distanceLabel: '240 м',
    instruction: 'Перейдіть Майдан Перемоги прямо',
    landmark: 'Орієнтир: сквер на розі вул. Перемоги та Грушевського, зупинка транспорту.',
    lat: 50.2584,
    lng: 28.6579,
  },
  {
    id: 'itstep-step-3',
    directionIcon: '←',
    distanceLabel: '180 м',
    instruction: 'Пройдіть уздовж вул. Перемоги до будинку №29',
    landmark: 'Орієнтир: вхід до Комп’ютерної академії IT STEP (вул. Перемоги, 29).',
    lat: 50.2602,
    lng: 28.6565,
  },
];

export const DEFAULT_SAVED_ROUTES: SavedRoute[] = [
  {
    id: 'route-zhytomyr-it-step',
    title: 'До академії IT STEP (вул. Перемоги, 29)',
    durationLabel: '9 хв',
    distanceLabel: '640 м',
    budgetLabel: '0 ₴ (пішки)',
    updatedLabel: 'Закріплений маршрут',
    sizeMb: 2.1,
    stopIds: ['zh-soborny', 'zh-peremohy', 'zh-it-step'],
    steps: IT_STEP_ROUTE_STEPS,
  },
  {
    id: 'route-zhytomyr-center-station',
    title: 'Соборний майдан · Вокзал Житомир',
    durationLabel: '35 хв',
    distanceLabel: '2.5 км',
    budgetLabel: '~150 ₴',
    updatedLabel: 'Оновлено сьогодні',
    sizeMb: 4.2,
    stopIds: ['zh-soborny', 'zh-tsum', 'zh-railway'],
    steps: DEFAULT_ROUTE_STEPS,
  },
];

export const DEFAULT_BUILDER_STOP_IDS = ['zh-soborny', 'zh-tsum', 'zh-railway'];

export const PHRASE_CARDS: PhraseItem[] = [
  {
    id: 'phrase-station',
    english: 'Excuse me, how do I get to the railway station?',
    phonetic: '[Ікск’юз мі, хау ду ай ґет ту зе рейлвей стейшн?]',
    ukrainian: 'Вибачте, як дістатися до залізничного вокзалу?',
    contextTag: 'Транспорт',
  },
  {
    id: 'phrase-center',
    english: 'Excuse me, where is Soborny Square?',
    phonetic: '[Ікск’юз мі, вер із Соборний Сквер?]',
    ukrainian: 'Вибачте, де знаходиться Майдан Соборний?',
    contextTag: 'Допомога',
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
