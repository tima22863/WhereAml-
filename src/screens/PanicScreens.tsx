import { useState } from 'react';
import { ModeSwitcher, StatusBadge } from '../components/DesignSystem';
import { CRISIS_PROBLEMS, ProblemSelector } from '../components/ProblemSelector';
import { EMERGENCY_NUMBERS, PHRASE_CARDS } from '../data/demoData';
import { AppMode, CrisisProblemId, GeoPoint, Place } from '../types';
import { findNearestSafePlace, formatDistance, formatWalkEta } from '../utils/routing';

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
  onBackToPanic,
}: {
  onBackToPanic: () => void;
}) {
  const [index, setIndex] = useState(0);
  const current = PHRASE_CARDS[index % PHRASE_CARDS.length];

  return (
    <section className="screen-container" aria-label="Картки фраз">
      <header className="screen-header">
        <h1 className="screen-title">Фраза перехожому</h1>
        <StatusBadge label={current.contextTag} tone="panic" />
      </header>

      <article className="card card--panic-yellow">
        <p className="phrase-en">{current.english}</p>
        <p className="phrase-phonetic">{current.phonetic}</p>
        <p className="phrase-uk">{current.ukrainian}</p>
      </article>

      <button
        type="button"
        className="btn btn--panic-yellow"
        onClick={() => setIndex((prev) => (prev + 1) % PHRASE_CARDS.length)}
      >
        Наступна фраза ({index + 1}/{PHRASE_CARDS.length})
      </button>

      <button type="button" className="btn btn--panic-dark" onClick={onBackToPanic}>
        Повернутися до режиму допомоги
      </button>
    </section>
  );
}
