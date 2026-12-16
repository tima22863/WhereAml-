export interface TranslationResult {
  english: string;
  phonetic: string;
  ukrainian: string;
  isExactMatch: boolean;
}

interface DictEntry {
  keywords: string[];
  ukrainian: string;
  english: string;
  phonetic: string;
}

const PHRASE_DICTIONARY: DictEntry[] = [
  {
    keywords: ['вокзал', 'поїзд', 'потяг', 'залізнич'],
    ukrainian: 'Де знаходиться залізничний вокзал?',
    english: 'Where is the railway station?',
    phonetic: '[Вер із зе рейлвей стейшн?]',
  },
  {
    keywords: ['автовокзал', 'автобус', 'маршрутк'],
    ukrainian: 'Де знаходиться автовокзал / зупинка автобуса?',
    english: 'Where is the bus station?',
    phonetic: '[Вер із зе бас стейшн?]',
  },
  {
    keywords: ['метро'],
    ukrainian: 'Вибачте, де найближче метро?',
    english: 'Excuse me, where is the nearest metro?',
    phonetic: '[Ікск’юз мі, вер із зе ніерест метро?]',
  },
  {
    keywords: ['аптека', 'ліки', 'таблетк'],
    ukrainian: 'Покажіть, будь ласка, найближчу аптеку.',
    english: 'Please show me the nearest pharmacy.',
    phonetic: '[Пліз шоу мі зе ніерест фармасі.]',
  },
  {
    keywords: ['лікар', 'лікарня', 'швидка', 'болить', 'погано'],
    ukrainian: 'Мені потрібен лікар / де лікарня?',
    english: 'I need a doctor. Where is the hospital?',
    phonetic: '[Ай нід е доктор. Вер із зе хоспітал?]',
  },
  {
    keywords: ['поліція', 'поліцейськ', 'вкрали', 'безпек'],
    ukrainian: 'Мені потрібна поліція, допоможіть.',
    english: 'I need the police. Please help me.',
    phonetic: '[Ай нід зе поліс. Пліз хелп мі.]',
  },
  {
    keywords: ['допомож', 'загубив', 'загубила', 'допомога'],
    ukrainian: 'Вибачте, я загубився. Допоможіть мені, будь ласка.',
    english: 'Excuse me, I am lost. Could you help me?',
    phonetic: '[Ікск’юз мі, ай ем лост. Куд ю хелп мі?]',
  },
  {
    keywords: ['заряд', 'батарея', 'розетк', 'павербанк'],
    ukrainian: 'Телефон розрядився. Де можна зарядити телефон?',
    english: 'My phone battery is dead. Where can I charge it?',
    phonetic: '[Май фоун бетрі із дед. Вер кен ай чардж іт?]',
  },
  {
    keywords: ['туалет', 'вбиральн'],
    ukrainian: 'Вибачте, де тут туалет?',
    english: 'Excuse me, where is the toilet?',
    phonetic: '[Ікск’юз мі, вер із зе тойлет?]',
  },
  {
    keywords: ['вода', 'пити', 'води'],
    ukrainian: 'Де можна купити питної води?',
    english: 'Where can I buy drinking water?',
    phonetic: '[Вер кен ай бай дрінкінґ вотер?]',
  },
  {
    keywords: ['їжа', 'поїсти', 'кафе', 'їдальня', 'магазин', 'супермаркет'],
    ukrainian: 'Де найближче кафе або супермаркет?',
    english: 'Where is the nearest cafe or supermarket?',
    phonetic: '[Вер із зе ніерест кефей ор супермаркет?]',
  },
  {
    keywords: ['скільки', 'коштує', 'ціна', 'гроші'],
    ukrainian: 'Скільки це коштує?',
    english: 'How much does it cost?',
    phonetic: '[Хау мач даз іт кост?]',
  },
  {
    keywords: ['карта', 'картк', 'готівк', 'термінал', 'банкомат'],
    ukrainian: 'Можна оплатити карткою? Де банкомат?',
    english: 'Can I pay by card? Where is an ATM?',
    phonetic: '[Кен ай пей бай кард? Вер із ен ей-ті-ем?]',
  },
  {
    keywords: ['вулиця', 'адреса', 'де я', 'знаходжусь'],
    ukrainian: 'Підкажіть, як називається ця вулиця?',
    english: 'Could you tell me the name of this street?',
    phonetic: '[Куд ю тел мі зе нейм оф зіс стріт?]',
  },
  {
    keywords: ['центр', 'майдан', 'соборн'],
    ukrainian: 'Як пройти до центру міста?',
    english: 'How do I get to the city center?',
    phonetic: '[Хау ду ай ґет ту зе сіті сентер?]',
  },
  {
    keywords: ['пішки', 'далеко', 'хвилин'],
    ukrainian: 'Це далеко пішки?',
    english: 'Is it far on foot?',
    phonetic: '[Із іт фар он фут?]',
  },
  {
    keywords: ['дякую', 'спасибі'],
    ukrainian: 'Дякую вам за допомогу!',
    english: 'Thank you very much for your help!',
    phonetic: '[Сенк ю вері мач фор йор хелп!]',
  },
  {
    keywords: ['англійськ', 'розумію', 'мова', 'переклад'],
    ukrainian: 'Я погано говорю англійською. Покажіть на карті.',
    english: 'I do not speak English well. Please show me on the map.',
    phonetic: '[Ай ду нот спік інґліш вел. Пліз шоу мі он зе меп.]',
  },
  {
    keywords: ['таксі', 'доїхати', 'машина'],
    ukrainian: 'Допоможіть викликати таксі, будь ласка.',
    english: 'Could you help me call a taxi, please?',
    phonetic: '[Куд ю хелп мі кол е тексі, пліз?]',
  },
  {
    keywords: ['готель', 'хостел', 'нічліг', 'переночувати'],
    ukrainian: 'Де тут найближчий готель?',
    english: 'Where is the nearest hotel?',
    phonetic: '[Вер із зе ніерест хоутел?]',
  },
];

const WORD_GLOSSARY: Record<string, { en: string; ph: string }> = {
  де: { en: 'where is', ph: 'вер із' },
  як: { en: 'how', ph: 'хау' },
  пройти: { en: 'to get to', ph: 'ту ґет ту' },
  дістатися: { en: 'to get to', ph: 'ту ґет ту' },
  знайти: { en: 'to find', ph: 'ту файнд' },
  мені: { en: 'I need', ph: 'ай нід' },
  потрібен: { en: 'need', ph: 'нід' },
  потрібна: { en: 'need', ph: 'нід' },
  потрібно: { en: 'need', ph: 'нід' },
  будь: { en: 'please', ph: 'пліз' },
  ласка: { en: '', ph: '' },
  вибачте: { en: 'excuse me', ph: 'ікск’юз мі' },
  допоможіть: { en: 'help me', ph: 'хелп мі' },
  покажіть: { en: 'show me', ph: 'шоу мі' },
  вулиця: { en: 'street', ph: 'стріт' },
  вулицю: { en: 'street', ph: 'стріт' },
  площа: { en: 'square', ph: 'сквер' },
  майдан: { en: 'square', ph: 'сквер' },
  зупинка: { en: 'bus stop', ph: 'бас стоп' },
  біля: { en: 'near', ph: 'нір' },
  поруч: { en: 'nearby', ph: 'нірбай' },
  найближчий: { en: 'nearest', ph: 'ніерест' },
  найближча: { en: 'nearest', ph: 'ніерест' },
  найближче: { en: 'nearest', ph: 'ніерест' },
  магазин: { en: 'shop', ph: 'шоп' },
  банк: { en: 'bank', ph: 'бенк' },
  пошта: { en: 'post office', ph: 'поуст офіс' },
  парк: { en: 'park', ph: 'парк' },
  міст: { en: 'bridge', ph: 'брідж' },
  лікарня: { en: 'hospital', ph: 'хоспітал' },
  аптека: { en: 'pharmacy', ph: 'фармасі' },
  вокзал: { en: 'station', ph: 'стейшн' },
  вода: { en: 'water', ph: 'вотер' },
  кава: { en: 'coffee', ph: 'кофі' },
  так: { en: 'yes', ph: 'єс' },
  ні: { en: 'no', ph: 'ноу' },
  привіт: { en: 'hello', ph: 'хелоу' },
  добрий: { en: 'good', ph: 'ґуд' },
  день: { en: 'day', ph: 'дей' },
  житомир: { en: 'Zhytomyr', ph: 'Житомир' },
  київська: { en: 'Kyivska', ph: 'Київська' },
  перемоги: { en: 'Peremohy', ph: 'Перемоги' },
  соборний: { en: 'Soborny', ph: 'Соборний' },
  академія: { en: 'Academy', ph: 'акедемі' },
};

const UK_TO_LATIN: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ye', ж: 'zh',
  з: 'z', и: 'y', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n',
  о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'yu', я: 'ya', '’': '', "'": '',
};

const EN_TO_UK_PHONETIC: Array<[RegExp, string]> = [
  [/tion/gi, 'шн'],
  [/sh/gi, 'ш'],
  [/ch/gi, 'ч'],
  [/th/gi, 'з'],
  [/ph/gi, 'ф'],
  [/qu/gi, 'кв'],
  [/oo/gi, 'у'],
  [/ee/gi, 'і'],
  [/ea/gi, 'і'],
  [/ay|ai/gi, 'ей'],
  [/ow|ou/gi, 'ау'],
  [/a/gi, 'е'],
  [/b/gi, 'б'],
  [/c/gi, 'к'],
  [/d/gi, 'д'],
  [/e/gi, 'е'],
  [/f/gi, 'ф'],
  [/g/gi, 'ґ'],
  [/h/gi, 'х'],
  [/i/gi, 'і'],
  [/j/gi, 'дж'],
  [/k/gi, 'к'],
  [/l/gi, 'л'],
  [/m/gi, 'м'],
  [/n/gi, 'н'],
  [/o/gi, 'о'],
  [/p/gi, 'п'],
  [/r/gi, 'р'],
  [/s/gi, 'с'],
  [/t/gi, 'т'],
  [/u/gi, 'ю'],
  [/v/gi, 'в'],
  [/w/gi, 'в'],
  [/x/gi, 'кс'],
  [/y/gi, 'й'],
  [/z/gi, 'з'],
];

function transliterateUkToEn(word: string): string {
  return Array.from(word.toLowerCase())
    .map((ch) => UK_TO_LATIN[ch] ?? ch)
    .join('');
}

export function englishToUkPhonetic(text: string): string {
  let out = text;
  for (const [pattern, repl] of EN_TO_UK_PHONETIC) {
    out = out.replace(pattern, repl);
  }
  return `[${out}]`;
}

export function translateOfflineWithPhonetic(input: string): TranslationResult[] {
  const clean = input.trim();
  if (!clean) return [];
  const lower = clean.toLowerCase();

  // 1. Check exact/keyword phrase matches
  const matches = PHRASE_DICTIONARY.filter((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );

  if (matches.length > 0) {
    return matches.slice(0, 4).map((m) => ({
      english: m.english,
      phonetic: m.phonetic,
      ukrainian: m.ukrainian,
      isExactMatch: true,
    }));
  }

  // 2. If user typed English text, provide Ukrainian phonetic pronunciation directly
  if (/^[a-zA-Z0-9\s.,?!'-]+$/.test(clean)) {
    return [
      {
        english: clean,
        phonetic: englishToUkPhonetic(clean),
        ukrainian: 'Вимова англійської фрази українськими літерами',
        isExactMatch: false,
      },
    ];
  }

  // 3. Word-by-word offline translation + transcription for custom Ukrainian phrases
  const words = clean.split(/\s+/);
  const enWords: string[] = [];
  const phWords: string[] = [];

  for (const rawWord of words) {
    const stripped = rawWord.toLowerCase().replace(/[.,!?«»"']/g, '');
    const hit = WORD_GLOSSARY[stripped];
    if (hit) {
      if (hit.en) enWords.push(hit.en);
      if (hit.ph) phWords.push(hit.ph);
    } else {
      enWords.push(transliterateUkToEn(rawWord));
      phWords.push(rawWord.toLowerCase());
    }
  }

  return [
    {
      english: enWords.join(' '),
      phonetic: `[${phWords.join(' ')}]`,
      ukrainian: clean,
      isExactMatch: false,
    },
  ];
}

export function getSuggestedTranslatorChips(): string[] {
  return ['Де вокзал', 'Потрібен лікар', 'Де аптека', 'Зарядити телефон', 'Де туалет', 'Скільки коштує'];
}
