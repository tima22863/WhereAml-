import { useEffect, useState } from 'react';
import { ModeSwitcher, StatusBadge } from '../components/DesignSystem';
import { CRISIS_PROBLEMS, ProblemSelector } from '../components/ProblemSelector';
import { EMERGENCY_NUMBERS, PHRASE_CARDS } from '../data/demoData';
import { AppMode, CrisisProblemId, GeoPoint, Place } from '../types';
import { findNearestSafePlace, formatDistance, formatWalkEta } from '../utils/routing';
import {
  getSuggestedTranslatorChips,
  translateOfflineWithPhonetic,
  translateOnlineWithPhonetic,
  TranslationResult,
  TranslatorInputMode,
} from '../utils/translator';
import { isSpeechSupported, speakText, stopSpeaking } from '../utils/speech';

export function PanicScreen({
  mode,
  places,
  manualLandmarkId,
  userLocation,
  activeProblems,
  onModeChange,
  onToggleProblem,
  onApplyProblemAction,
  onRequestGps,
  onSelectLandmark,
  onOpenSafeRoute,
  onOpenPhrases,
}: {
  mode: AppMode;
  places: Place[];
  manualLandmarkId: string;
  userLocation: GeoPoint;
  activeProblems: CrisisProblemId[];
  onModeChange: (mode: AppMode) => void;
  onToggleProblem: (problem: CrisisProblemId) => void;
  onApplyProblemAction: (problem: CrisisProblemId) => void;
  onRequestGps: () => void;
  onSelectLandmark: (placeId: string) => void;
  onOpenSafeRoute: (safePlace: Place) => void;
  onOpenPhrases: () => void;
}) {
  const [showSosSheet, setShowSosSheet] = useState(false);
  const [showLandmarkList, setShowLandmarkList] = useState(false);
  const [locationRefreshed, setLocationRefreshed] = useState(false);

  const currentLandmark = places.find((p) => p.id === manualLandmarkId) ?? places[places.length - 1];
  const safePlaces = places.filter((p) => p.isSafePoint);
  const nearestSafe = findNearestSafePlace(userLocation, places);
  const problemBadgeLabel =
    activeProblems
      .map((id) => CRISIS_PROBLEMS.find((p) => p.id === id)?.label)
      .filter(Boolean)
      .join(' · ') || 'Оберіть проблему';

  const handleRefreshLocation = () => {
    setLocationRefreshed(true);
    onRequestGps();
    setShowLandmarkList(true);
  };

  return (
    <section className="screen-container" aria-label="Я загубився">
      <header className="screen-header">
        <h1 className="screen-title">Я загубився</h1>
        <StatusBadge label={problemBadgeLabel} tone="panic" />
      </header>

      <ModeSwitcher mode={mode} panicTheme onChange={onModeChange} />

      <ProblemSelector
        activeProblems={activeProblems}
        onToggleProblem={onToggleProblem}
        onApplyProblemAction={onApplyProblemAction}
      />

      <div className="card card--panic">
        <p className="phrase-uk">Ви зараз тут:</p>
        <p className="card__title">
          {userLocation.label ??
            (currentLandmark.id === 'zh-soborny'
              ? 'Майдан Соборний, 1 (біля Головпоштамту, Житомир)'
              : `${currentLandmark.name} (${currentLandmark.landmark})`)}
        </p>
        {locationRefreshed && (
          <p className="phrase-uk">
            Якщо GPS вимкнено, оберіть найближчий видимий орієнтир нижче.
          </p>
        )}
      </div>

      {showLandmarkList && (
        <div className="card card--panic">
          <p className="card__title">Обрати орієнтир вручну:</p>
          <div className="chips-row">
            {safePlaces.map((place) => (
              <button
                key={place.id}
                type="button"
                className={`btn btn--inline ${
                  place.id === currentLandmark.id ? 'btn--panic-yellow' : 'btn--panic-dark'
                }`}
                onClick={() => {
                  onSelectLandmark(place.id);
                  setShowLandmarkList(false);
                }}
              >
                {place.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <button type="button" className="btn btn--panic-yellow" onClick={handleRefreshLocation}>
        Де я зараз? (Оновити)
      </button>

      <button
        type="button"
        className="btn btn--panic-dark"
        onClick={() => onOpenSafeRoute(nearestSafe.place)}
      >
        Найближчий безпечний орієнтир ({nearestSafe.place.name} · {formatDistance(nearestSafe.meters)}, ~{formatWalkEta(nearestSafe.meters)})
      </button>

      <button type="button" className="btn btn--panic-dark-yellow" onClick={onOpenPhrases}>
        Показати фразу перехожому
      </button>

      <button
        type="button"
        className="btn btn--panic-sos"
        aria-expanded={showSosSheet}
        onClick={() => setShowSosSheet((prev) => !prev)}
      >
        SOS · Екстрені номери
      </button>

      {showSosSheet && (
        <div className="card card--panic-yellow" role="region" aria-label="Екстрені номери">
          <h2 className="card__title">Екстрені служби (офлайн-довідник)</h2>
          {EMERGENCY_NUMBERS.map((item) => (
            <div key={item.number} className="row-between">
              <div>
                <p className="card__title">
                  {item.number} — {item.label}
                </p>
                <p className="phrase-uk">{item.note}</p>
              </div>
              <a href={`tel:${item.number}`} className="btn btn--panic-sos btn--inline">
                Подзвонити {item.number}
              </a>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function PhrasesScreen({
  panicTheme,
  onBack,
}: {
  panicTheme: boolean;
  onBack: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [inputMode, setInputMode] = useState<TranslatorInputMode>('auto');
  const [onlineTranslation, setOnlineTranslation] = useState<TranslationResult | null>(null);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [customCard, setCustomCard] = useState<{
    english: string;
    phonetic: string;
    ukrainian: string;
    contextTag: string;
  } | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const handleSpeak = (key: string, text: string, lang: 'en-US' | 'uk-UA' = 'en-US') => {
    setSpeechError(null);
    if (speakingKey === key) {
      stopSpeaking();
      setSpeakingKey(null);
      return;
    }
    setSpeakingKey(key);
    const started = speakText(
      text,
      lang,
      () => setSpeakingKey(null),
      (msg) => setSpeechError(msg)
    );
    if (!started) setSpeakingKey(null);
  };

  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 2) {
      setOnlineTranslation(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void translateOnlineWithPhonetic(clean, inputMode, controller.signal).then((res) => {
        if (!controller.signal.aborted) {
          setOnlineTranslation(res);
        }
      });
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, inputMode]);

  const preset = PHRASE_CARDS[index % PHRASE_CARDS.length];
  const current = customCard ?? preset;
  const offlineResults = translateOfflineWithPhonetic(query, inputMode);
  const translations = onlineTranslation
    ? [onlineTranslation, ...offlineResults.filter((r) => r.english !== onlineTranslation.english)]
    : offlineResults;
  const quickChips = getSuggestedTranslatorChips();

  return (
    <section className="screen-container" aria-label="Картки фраз і перекладач">
      <header className="screen-header">
        <h1 className="screen-title">Фраза перехожому</h1>
        <StatusBadge label={current.contextTag} tone={panicTheme ? 'panic' : 'neutral'} />
      </header>

      <article className={`card ${panicTheme ? 'card--panic-yellow' : 'card--step-active'}`}>
        <p className="phrase-en">{current.english}</p>
        <p className="phrase-phonetic">{current.phonetic}</p>
        <p className="phrase-uk">{current.ukrainian}</p>
        {isSpeechSupported() && (
          <div className="actions-row">
            <button
              type="button"
              className={`btn btn--inline ${panicTheme ? 'btn--panic-dark-yellow' : 'btn--secondary'}`}
              onClick={() => handleSpeak('main-en', current.english, 'en-US')}
            >
              {speakingKey === 'main-en' ? '⏹ Зупинити' : '🔊 Озвучити англійською'}
            </button>
          </div>
        )}
      </article>

      <button
        type="button"
        className={`btn ${panicTheme ? 'btn--panic-yellow' : 'btn--primary'}`}
        onClick={() => {
          setCustomCard(null);
          setIndex((prev) => (prev + 1) % PHRASE_CARDS.length);
        }}
      >
        Наступна фраза ({index + 1}/{PHRASE_CARDS.length})
      </button>

      <div
        className={`card ${panicTheme ? 'card--panic' : ''}`}
        role="region"
        aria-label="Офлайн-перекладач з транскрипцією"
      >
        <h2 className="card__title">Офлайн-перекладач із транскрипцією</h2>
        {speechError && (
          <p className="alert-card__body" style={{ color: '#ef4444' }}>
            {speechError}
          </p>
        )}
        <p className="phrase-uk">
          Пишіть українською, латиницею (напр. de vokzal) або англійською — отримаєте переклад і вимову.
        </p>

        <div className="chips-row" role="group" aria-label="Мова введення">
          {(
            [
              ['auto', 'Авто'],
              ['uk_latin', 'Укр (латиниця)'],
              ['en', 'English'],
            ] as Array<[TranslatorInputMode, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`filter-chip ${inputMode === id ? 'filter-chip--active' : ''}`}
              onClick={() => setInputMode(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="input-field"
          placeholder="Напр.: Де вокзал, Потрібен лікар, Де туалет..."
          aria-label="Текст для перекладу"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="chips-row">
          {quickChips.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`filter-chip ${query === chip ? 'filter-chip--active' : ''}`}
              onClick={() => setQuery(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        {translations.map((item, idx) => (
          <div
            key={`${item.english}-${idx}`}
            className={`card ${panicTheme ? 'card--panic-yellow' : 'card--summary-blue'}`}
          >
            <p className="card__title">{item.english}</p>
            <p className="phrase-phonetic">{item.phonetic}</p>
            <p className="phrase-uk">{item.ukrainian}</p>
            <div className="actions-row">
              {isSpeechSupported() && (
                <button
                  type="button"
                  className={`btn btn--inline ${panicTheme ? 'btn--panic-yellow' : 'btn--primary'}`}
                  onClick={() => handleSpeak(`res-${idx}`, item.english, 'en-US')}
                >
                  {speakingKey === `res-${idx}` ? '⏹ Стоп' : '🔊 Озвучити'}
                </button>
              )}
              <button
                type="button"
                className={`btn btn--inline ${panicTheme ? 'btn--panic-dark-yellow' : 'btn--secondary'}`}
                onClick={() =>
                  setCustomCard({
                    english: item.english,
                    phonetic: item.phonetic,
                    ukrainian: item.ukrainian,
                    contextTag: 'Переклад',
                  })
                }
              >
                Показати великим шрифтом
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        className={`btn ${panicTheme ? 'btn--panic-dark' : 'btn--secondary'}`}
        onClick={onBack}
      >
        {panicTheme ? 'Повернутися до режиму допомоги' : 'Повернутися на головну'}
      </button>
    </section>
  );
}
