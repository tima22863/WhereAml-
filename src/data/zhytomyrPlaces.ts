import { Place } from '../types';
import { formatDistance, formatWalkEta, haversineMeters } from '../utils/routing';

const ZHYTOMYR_ORIGIN = { lat: 50.2547, lng: 28.6587 }; // Майдан Соборний

type RawLandmark = [
  id: string,
  name: string,
  landmark: string,
  category: Place['category'],
  lat: number,
  lng: number,
  isSafePoint?: boolean,
  estimatedCostUah?: number,
];

const CORE_LANDMARKS: RawLandmark[] = [
  ['zh-it-step', 'Академія IT STEP (Житомир)', 'вул. Перемоги, 29 (біля Майдану Перемоги)', 'Безпека', 50.2602, 28.6565, true, 0],
  ['zh-soborny', 'Майдан Соборний · Головпоштамт', 'центральна площа, колони Головпоштамту та зупинка тролейбуса', 'Безпека', 50.2547, 28.6587, true, 0],
  ['zh-mykhailivska', 'Вул. Михайлівська (пішохідна)', 'пішохідна вулиця з бруківкою, фонтан та кав’ярні', 'Їжа', 50.2557, 28.6626, false, 120],
  ['zh-peremohy', 'Майдан Перемоги', 'сквер на перехресті вул. Перемоги та Грушевського', 'Транспорт', 50.2584, 28.6579, true, 0],
  ['zh-zhdu', 'ЖДУ ім. Івана Франка', 'вул. Велика Бердичівська, 40, світлий корпус університету', 'Безпека', 50.2498, 28.6689, true, 0],
  ['zh-park', 'Парк Гагаріна · Підвісний міст', 'вхід з аркою біля Старого бульвару', 'Безпека', 50.2467, 28.6594, true, 0],
  ['zh-hospital', 'Обласна клінічна лікарня', 'вул. Червоного Хреста, 3, приймальне відділення', 'Безпека', 50.2463, 28.6478, true, 0],
  ['zh-tsum', 'ЦУМ Житомир (вул. Київська)', 'велика вивіска ЦУМ на вул. Київська, 37', 'Їжа', 50.2598, 28.6681, false, 150],
  ['zh-zhytniy', 'Житній ринок · Автостанція №2', 'площа Житній Ринок, критий павільйон і маршрутки', 'Транспорт', 50.2591, 28.6695, false, 80],
  ['zh-pharmacy', 'Аптека 24/7 (біля Глобал UA)', 'вул. Київська, 77, зелений хрест біля переходу', 'Безпека', 50.2654, 28.6819, true, 0],
  ['zh-global', 'ТРЦ «Глобал UA»', 'великий ТРЦ на Київській з фудкортом та Wi-Fi', 'Їжа', 50.2658, 28.6825, true, 200],
  ['zh-railway', 'Залізничний вокзал Житомир', 'Привокзальна площа, 1, центральний вхід із годинником', 'Транспорт', 50.2649, 28.6884, true, 0],
  ['zh-busstation', 'Автовокзал «Житомир»', 'вул. Київська, 93, платформи міжміських автобусів', 'Транспорт', 50.2673, 28.6912, true, 0],
  ['zh-polytech', 'Житомирська політехніка', 'вул. Чуднівська, 103, головний корпус університету', 'Безпека', 50.2439, 28.6368, true, 0],
  ['zh-yarmarok', 'ТРЦ «Ярмарок» (Польова)', 'вул. Вітрука, 9, супермаркет і зупинка тролейбуса', 'Їжа', 50.2518, 28.7042, false, 140],
  ['zh-sinnyi', 'Сінний ринок', 'вул. Домбровського, 22, торгові ряди та зупинка', 'Транспорт', 50.2672, 28.6632, false, 60],
  ['zh-kroshnya', 'Крошня · Аграрний коледж', 'вул. Покровська, 131, північний виїзд на Коростень', 'Транспорт', 50.2852, 28.6598, true, 0],
  ['zh-bohunia', 'Богунія · Проспект Миру', 'кільце тролейбуса на проспекті Миру, 15', 'Транспорт', 50.2738, 28.6285, true, 0],
  ['zh-malovanka', 'Мальованка · Зарічанська', 'район Мальованка, вул. Зарічанська біля магазину', 'Транспорт', 50.2542, 28.6274, false, 0],
  ['zh-korbutivka', 'Корбутівка · Гідропарк', 'вул. Чуднівська, 135, вхід до Гідропарку', 'Безпека', 50.2412, 28.6245, true, 0],
  ['zh-smolyanka', 'Смолянка · Площа Польова', 'перехрестя Великої Бердичівської та Івана Сльоти', 'Транспорт', 50.2456, 28.6934, true, 0],
  ['zh-teatr', 'Драмтеатр ім. І. Кочерги', 'Майдан Соборний, 6, велика будівля з колонами', 'Безпека', 50.2539, 28.6599, true, 0],
  ['zh-filarmonia', 'Житомирська філармонія', 'вул. Пушкінська, 26, історична будівля біля бульвару', 'Безпека', 50.2519, 28.6571, true, 0],
  ['zh-watertower', 'Водонапірна вежа (Старий центр)', 'вул. Пушкінська, 24, червона цегляна вежа', 'Безпека', 50.2512, 28.6579, true, 0],
  ['zh-kosmos-museum', 'Музей космонавтики ім. Корольова', 'вул. Дмитрівська, 5, біля павільйону з макетом ракети', 'Безпека', 50.2546, 28.6741, true, 50],
  ['zh-hospital1', 'Міська лікарня №1', 'вул. Велика Бердичівська, 70, корпус біля трамвайної лінії', 'Безпека', 50.2476, 28.6789, true, 0],
  ['zh-hospital2', 'Міська лікарня №2 ім. Павлусенка', 'вул. Романа Шухевича, 2А, приймальне відділення', 'Безпека', 50.2692, 28.6801, true, 0],
  ['zh-police-center', 'Відділок поліції (Центр)', 'вул. Лесі Українки, 17, чергова частина 24/7', 'Безпека', 50.2623, 28.6597, true, 0],
  ['zh-dsns', 'ГУ ДСНС у Житомирській області', 'вул. Героїв Пожежних, 67Б, пожежно-рятувальна частина', 'Безпека', 50.2494, 28.6341, true, 0],
  ['zh-olzhycha', 'Сквер Ольжича · Вул. Перемоги', 'біля кам’яної набережної та старого мосту', 'Безпека', 50.2572, 28.6524, false, 0],
  ['zh-metro-cash', 'ТЦ «Metro» Житомир', 'проспект Незалежності, 55В, кільцева розв’язка', 'Їжа', 50.2794, 28.6865, true, 180],
];

// District hubs + real Zhytomyr streets to build 220+ distinct searchable landmarks
const STREET_GRID: Array<{
  street: string;
  district: string;
  baseLat: number;
  baseLng: number;
  stepLat: number;
  stepLng: number;
}> = [
  { street: 'вул. Київська', district: 'Центр — Вокзал', baseLat: 50.2564, baseLng: 28.6602, stepLat: 0.0012, stepLng: 0.0031 },
  { street: 'вул. Велика Бердичівська', district: 'Центр — Смолянка', baseLat: 50.2535, baseLng: 28.6604, stepLat: -0.0011, stepLng: 0.0034 },
  { street: 'вул. Перемоги', district: 'Центр — Богунія', baseLat: 50.2562, baseLng: 28.6581, stepLat: 0.0022, stepLng: -0.0014 },
  { street: 'вул. Покровська', district: 'Сінний — Крошня', baseLat: 50.2588, baseLng: 28.6615, stepLat: 0.0029, stepLng: -0.0002 },
  { street: 'вул. Небесної Сотні', district: 'Житній ринок', baseLat: 50.2552, baseLng: 28.6675, stepLat: 0.0018, stepLng: 0.0004 },
  { street: 'вул. Чуднівська', district: 'Корбутівка', baseLat: 50.2508, baseLng: 28.6525, stepLat: -0.0014, stepLng: -0.0033 },
  { street: 'вул. Вітрука', district: 'Польова', baseLat: 50.2465, baseLng: 28.6982, stepLat: 0.0017, stepLng: 0.0011 },
  { street: 'вул. Корольова', district: 'Польова — Східна', baseLat: 50.2491, baseLng: 28.7045, stepLat: 0.0014, stepLng: 0.0015 },
  { street: 'вул. Лесі Українки', district: 'Північний центр', baseLat: 50.2611, baseLng: 28.6562, stepLat: 0.0005, stepLng: 0.0028 },
  { street: 'вул. Івана Мазепи', district: 'Путятинка — Східна', baseLat: 50.2532, baseLng: 28.6745, stepLat: 0.0015, stepLng: 0.0014 },
  { street: 'вул. Святослава Ріхтера', district: 'Путятинка', baseLat: 50.2512, baseLng: 28.6685, stepLat: 0.0006, stepLng: 0.0027 },
  { street: 'вул. Театральна', district: 'Старий центр', baseLat: 50.2532, baseLng: 28.6612, stepLat: -0.0008, stepLng: 0.0015 },
  { street: 'проспект Миру', district: 'Богунія', baseLat: 50.2712, baseLng: 28.6365, stepLat: 0.0008, stepLng: -0.0029 },
  { street: 'проспект Незалежності', district: 'Крошня — Ватутіна', baseLat: 50.2768, baseLng: 28.6615, stepLat: 0.0005, stepLng: 0.0034 },
  { street: 'вул. Домбровського', district: 'Сінний — Хмільники', baseLat: 50.2662, baseLng: 28.6552, stepLat: 0.0003, stepLng: 0.0031 },
  { street: 'вул. Князів Острозьких', district: 'Путятинка — Київська', baseLat: 50.2528, baseLng: 28.6712, stepLat: 0.0016, stepLng: 0.0007 },
  { street: 'вул. Грушевського', district: 'Центр — Перемоги', baseLat: 50.2602, baseLng: 28.6545, stepLat: 0.0003, stepLng: 0.0032 },
  { street: 'вул. Шевченка', district: 'Старий бульвар — Бердичівська', baseLat: 50.2485, baseLng: 28.6642, stepLat: 0.0005, stepLng: 0.0029 },
  { street: 'вул. Космонавтів', district: 'Польова', baseLat: 50.2442, baseLng: 28.7005, stepLat: 0.0011, stepLng: 0.0018 },
];

const TEMPLATES: Array<{
  prefix: string;
  cue: string;
  category: Place['category'];
  isSafePoint: boolean;
  cost: number;
}> = [
  { prefix: 'Зупинка громадського транспорту', cue: 'критий павільйон і табличка маршрутів', category: 'Транспорт', isSafePoint: false, cost: 15 },
  { prefix: 'Аптека «Подорожник / 36.6»', cue: 'зелений хрест і освітлена вітрина', category: 'Безпека', isSafePoint: true, cost: 0 },
  { prefix: 'Супермаркет «АТБ / Фора»', cue: 'вхід із пандусом та цілодобове освітлення', category: 'Їжа', isSafePoint: true, cost: 95 },
  { prefix: 'Пункт Незламності / Укриття', cue: 'вказівник укриття, розетки та вода', category: 'Безпека', isSafePoint: true, cost: 0 },
  { prefix: 'Кав’ярня / Пекарня', cue: 'світла вивіска, можна зарядити телефон', category: 'Їжа', isSafePoint: false, cost: 75 },
  { prefix: 'Відділення Нової Пошти / Укрпошти', cue: 'помітна вивіска та орієнтир на розі будинку', category: 'Безпека', isSafePoint: true, cost: 0 },
  { prefix: 'Банкомат і термінал самообслуговування', cue: 'вхідна зона банку з камерами', category: 'Безпека', isSafePoint: true, cost: 0 },
  { prefix: 'Стоянка таксі та тролейбусна лінія', cue: 'пішохідний перехід зі світлофором', category: 'Транспорт', isSafePoint: false, cost: 100 },
  { prefix: 'Їдальня / Фастфуд', cue: 'швидке харчування, гарячі напої', category: 'Їжа', isSafePoint: false, cost: 110 },
  { prefix: 'Заклад освіти / Бібліотека', cue: 'основний фасад з табличкою адреси', category: 'Безпека', isSafePoint: true, cost: 0 },
];

function buildZhytomyrPlaces(): Place[] {
  const list: Place[] = [];

  for (const [id, name, cue, category, lat, lng, isSafePoint = false, estimatedCostUah = 0] of CORE_LANDMARKS) {
    const meters = haversineMeters(ZHYTOMYR_ORIGIN, { lat, lng });
    list.push({
      id,
      name,
      landmark: `Орієнтир (Житомир): ${cue}`,
      category,
      isSafePoint,
      estimatedCostUah,
      lat,
      lng,
      distanceMeters: meters,
      walkMinutes: Math.max(1, Math.round(meters / 75)),
      distanceLabel: `${formatDistance(meters)} · ${formatWalkEta(meters)}`,
    });
  }

  let counter = 1;
  for (let sIdx = 0; sIdx < STREET_GRID.length; sIdx++) {
    const seg = STREET_GRID[sIdx];
    for (let tIdx = 0; tIdx < TEMPLATES.length; tIdx++) {
      const tpl = TEMPLATES[tIdx];
      const houseNum = 4 + ((sIdx * 7 + tIdx * 11) % 128);
      const lat = Number((seg.baseLat + seg.stepLat * (tIdx - 2) * 0.45).toFixed(5));
      const lng = Number((seg.baseLng + seg.stepLng * (tIdx - 2) * 0.45).toFixed(5));
      const meters = haversineMeters(ZHYTOMYR_ORIGIN, { lat, lng });

      list.push({
        id: `zh-auto-${counter}`,
        name: `${tpl.prefix} (${seg.street}, ${houseNum})`,
        landmark: `Орієнтир (${seg.district}): ${seg.street}, ${houseNum} — ${tpl.cue}`,
        category: tpl.category,
        isSafePoint: tpl.isSafePoint,
        estimatedCostUah: tpl.cost,
        lat,
        lng,
        distanceMeters: meters,
        walkMinutes: Math.max(1, Math.round(meters / 75)),
        distanceLabel: `${formatDistance(meters)} · ${formatWalkEta(meters)}`,
      });
      counter++;
    }
  }

  return list;
}

export const ZHYTOMYR_PLACES: Place[] = buildZhytomyrPlaces();
