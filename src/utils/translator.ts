export type TranslatorInputMode = 'auto' | 'uk_latin' | 'en';

export interface TranslationResult {
  english: string;
  phonetic: string;
  ukrainian: string;
  isExactMatch: boolean;
  source?: 'online' | 'offline';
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
  я: { en: 'I', ph: 'ай' },
  ти: { en: 'you', ph: 'ю' },
  ми: { en: 'we', ph: 'ві' },
  ви: { en: 'you', ph: 'ю' },
  де: { en: 'where is', ph: 'вер із' },
  як: { en: 'how', ph: 'хау' },
  хочу: { en: 'want', ph: 'вонт' },
  шукаю: { en: 'am looking for', ph: 'ем лукінґ фор' },
  їм: { en: 'eat', ph: 'іт' },
  їсти: { en: 'to eat', ph: 'ту іт' },
  пити: { en: 'to drink', ph: 'ту дрінк' },
  йти: { en: 'to walk', ph: 'ту вок' },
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
  діти: { en: 'children', ph: 'чілдрен' },
  дітей: { en: 'children', ph: 'чілдрен' },
  люди: { en: 'people', ph: 'піпл' },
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

const LATIN_TO_UK_RULES: Array<[RegExp, string]> = [
  [/shch/gi, 'щ'],
  [/zh/gi, 'ж'],
  [/kh/gi, 'х'],
  [/ts/gi, 'ц'],
  [/ch/gi, 'ч'],
  [/sh/gi, 'ш'],
  [/ya/gi, 'я'],
  [/yu/gi, 'ю'],
  [/ye/gi, 'є'],
  [/yi/gi, 'ї'],
  [/ia/gi, 'я'],
  [/iu/gi, 'ю'],
  [/ie/gi, 'є'],
  [/a/gi, 'а'],
  [/b/gi, 'б'],
  [/v/gi, 'в'],
  [/h/gi, 'г'],
  [/g/gi, 'ґ'],
  [/d/gi, 'д'],
  [/e/gi, 'е'],
  [/z/gi, 'з'],
  [/y/gi, 'и'],
  [/i/gi, 'і'],
  [/j/gi, 'й'],
  [/k/gi, 'к'],
  [/l/gi, 'л'],
  [/m/gi, 'м'],
  [/n/gi, 'н'],
  [/o/gi, 'о'],
  [/p/gi, 'п'],
  [/r/gi, 'р'],
  [/s/gi, 'с'],
  [/t/gi, 'т'],
  [/u/gi, 'у'],
  [/f/gi, 'ф'],
  [/c/gi, 'ц'],
];

const EN_WORD_PHONETICS: Record<string, string> = {
  i: 'ай',
  you: 'ю',
  we: 'ві',
  they: 'зей',
  he: 'хі',
  she: 'ші',
  it: 'іт',
  is: 'із',
  am: 'ем',
  are: 'ар',
  the: 'зе',
  a: 'е',
  an: 'ен',
  where: 'вер',
  how: 'хау',
  what: 'вот',
  please: 'пліз',
  help: 'хелп',
  me: 'мі',
  my: 'май',
  eat: 'іт',
  drink: 'дрінк',
  water: 'вотер',
  station: 'стейшн',
  pharmacy: 'фармасі',
  hospital: 'хоспітал',
  police: 'поліс',
  street: 'стріт',
  children: 'чілдрен',
  kids: 'кідз',
  people: 'піпл',
  hello: 'хелоу',
  thank: 'сенк',
  thanks: 'сенкс',
  excuse: 'ікск’юз',
  sorry: 'сорі',
  need: 'нід',
  want: 'вонт',
  find: 'файнд',
  near: 'нір',
  nearest: 'ніерест',
  far: 'фар',
  here: 'хір',
  there: 'зер',
  can: 'кен',
  could: 'куд',
  do: 'ду',
  does: 'даз',
  to: 'ту',
  in: 'ін',
  on: 'он',
  at: 'ет',
  for: 'фор',
  of: 'оф',
  and: 'енд',
  or: 'ор',
  not: 'нот',
  yes: 'єс',
  no: 'ноу',
};

const EN_TO_UK_RULES: Array<[RegExp, string]> = [
  [/tion/gi, 'шн'],
  [/sion/gi, 'жн'],
  [/sh/gi, 'ш'],
  [/ch/gi, 'ч'],
  [/th/gi, 'з'],
  [/ph/gi, 'ф'],
  [/qu/gi, 'кв'],
  [/ck/gi, 'к'],
  [/ng/gi, 'нґ'],
  [/oo/gi, 'у'],
  [/ee/gi, 'і'],
  [/ea/gi, 'і'],
  [/ay|ai/gi, 'ей'],
  [/ow|ou/gi, 'ау'],
  [/a/gi, 'а'],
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

export function latinToCyrillicUk(input: string): string {
  let out = input
    .replace(/\byim\b/gi, 'їм')
    .replace(/\byisty\b/gi, 'їсти')
    .replace(/\byizha\b/gi, 'їжа')
    .replace(/\byi\b/gi, 'ї')
    .replace(/\bditey\b/gi, 'дітей')
    .replace(/\bdity\b/gi, 'діти');

  for (const [pattern, repl] of LATIN_TO_UK_RULES) {
    out = out.replace(pattern, repl);
  }
  return out;
}

function isPureLatin(text: string): boolean {
  return /^[a-zA-Z0-9\s.,?!'-]+$/.test(text);
}

function shouldTreatLatinAsUkrainian(text: string, inputMode: TranslatorInputMode): boolean {
  if (inputMode === 'uk_latin') return true;
  if (inputMode === 'en') return false;

  // Auto-detect common Ukrainian transliteration words / endings
  const lower = text.toLowerCase();
  const translitMarkers = [
    /\bya\b/,
    /\byim\b/,
    /\bde\b/,
    /\byak\b/,
    /\bmeni\b/,
    /\bvokzal/,
    /\bapteka/,
    /\bpotriben|\bpotribna|\bpotribno/,
    /\blikarn|\blikar/,
    /\bskilky|\bkoshtuye/,
    /\btualet/,
    /\bzahubyv/,
    /\bdopomozh/,
    /\bditey\b|\bdity\b/,
    /\bzhytomyr/,
    /\bvul\b|\bvulyts/,
    /\bshukayu|\bkhocu|\bkhochu/,
  ];
  if (translitMarkers.some((re) => re.test(lower))) return true;

  // Also check if converting Latin -> Cyrillic yields known dictionary/glossary words
  const converted = latinToCyrillicUk(lower);
  const words = converted.split(/\s+/);
  return words.some((w) => Boolean(WORD_GLOSSARY[w.replace(/[.,!?«»"']/g, '')]));
}

function transliterateUkToEn(word: string): string {
  return Array.from(word.toLowerCase())
    .map((ch) => UK_TO_LATIN[ch] ?? ch)
    .join('');
}

export function englishToUkPhonetic(text: string): string {
  const words = text.split(/\s+/).map((raw) => {
    const match = raw.match(/^([^a-zA-Z]*)([a-zA-Z'-]+)([^a-zA-Z]*)$/);
    if (!match) return raw;
    const [, lead, core, trail] = match;
    const known = EN_WORD_PHONETICS[core.toLowerCase()];
    if (known) return `${lead}${known}${trail}`;

    let converted = core;
    for (const [pattern, repl] of EN_TO_UK_RULES) {
      converted = converted.replace(pattern, repl);
    }
    return `${lead}${converted.toLowerCase()}${trail}`;
  });
  return `[${words.join(' ')}]`;
}

export function translateOfflineWithPhonetic(
  input: string,
  inputMode: TranslatorInputMode = 'auto'
): TranslationResult[] {
  const clean = input.trim();
  if (!clean) return [];

  const isLatin = isPureLatin(clean);
  const treatAsUkLatin = isLatin && shouldTreatLatinAsUkrainian(clean, inputMode);

  if (isLatin && !treatAsUkLatin) {
    return [
      {
        english: clean,
        phonetic: englishToUkPhonetic(clean),
        ukrainian: 'Вимова англійської фрази українськими літерами',
        isExactMatch: false,
        source: 'offline',
      },
    ];
  }

  const ukText = treatAsUkLatin ? latinToCyrillicUk(clean) : clean;
  const lower = ukText.toLowerCase();

  const matches = PHRASE_DICTIONARY.filter((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );

  if (matches.length > 0) {
    return matches.slice(0, 4).map((m) => ({
      english: m.english,
      phonetic: m.phonetic,
      ukrainian: m.ukrainian,
      isExactMatch: true,
      source: 'offline',
    }));
  }

  const words = ukText.split(/\s+/);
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
      ukrainian: ukText,
      isExactMatch: false,
      source: 'offline',
    },
  ];
}

export async function translateOnlineWithPhonetic(
  input: string,
  inputMode: TranslatorInputMode = 'auto',
  signal?: AbortSignal
): Promise<TranslationResult | null> {
  const clean = input.trim();
  if (!clean || clean.length < 2 || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return null;
  }

  const isLatin = isPureLatin(clean);
  const treatAsUkLatin = isLatin && shouldTreatLatinAsUkrainian(clean, inputMode);
  const queryText = treatAsUkLatin ? latinToCyrillicUk(clean) : clean;
  const langpair = isLatin && !treatAsUkLatin ? 'en|uk' : 'uk|en';

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(queryText)}&langpair=${langpair}`;
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseData?: { translatedText?: string };
    };
    const translated = data.responseData?.translatedText?.trim();
    if (!translated) return null;

    if (langpair === 'en|uk') {
      return {
        english: clean,
        phonetic: englishToUkPhonetic(clean),
        ukrainian: translated,
        isExactMatch: true,
        source: 'online',
      };
    }

    return {
      english: translated,
      phonetic: englishToUkPhonetic(translated),
      ukrainian: queryText,
      isExactMatch: true,
      source: 'online',
    };
  } catch {
    return null;
  }
}

export function getSuggestedTranslatorChips(): string[] {
  return ['Де вокзал', 'Потрібен лікар', 'Де аптека', 'Зарядити телефон', 'Де туалет', 'Скільки коштує'];
}
