import { useEffect, useState } from 'react';
import {
  ConfirmationModal,
  EmptyStateCard,
  LoadingSkeleton,
  ModeSwitcher,
  StatusBadge,
  ToastBanner,
} from '../components/DesignSystem';
import { OfflineMap } from '../components/OfflineMap';
import { ProblemSelector } from '../components/ProblemSelector';
import { AppMode, CrisisProblemId, GeoPoint, Place, PlaceCategory, RouteStep, SavedRoute, ScreenId } from '../types';
import {
  formatDistance,
  formatWalkEta,
  getCachedTileStats,
  haversineMeters,
  precacheAreaTiles,
} from '../utils/routing';
import { isSpeechSupported, speakText } from '../utils/speech';

const CATEGORIES: PlaceCategory[] = ['Усе', 'Транспорт', 'Безпека', 'Їжа'];

export function HomeScreen({
  mode,
  isOnline,
  panicTheme,
  activeProblems,
  savedRoutes,
  onModeChange,
  onToggleProblem,
  onApplyProblemAction,
  onContinueRoute,
  onNavigate,
}: {
  mode: AppMode;
  isOnline: boolean;
  panicTheme: boolean;
  activeProblems: CrisisProblemId[];
  savedRoutes: SavedRoute[];
  onModeChange: (mode: AppMode) => void;
  onToggleProblem: (problem: CrisisProblemId) => void;
  onApplyProblemAction: (problem: CrisisProblemId) => void;
  onContinueRoute: (routeId: string) => void;
  onNavigate: (screen: ScreenId) => void;
}) {
  const firstRoute = savedRoutes[0];

  return (
    <section className="screen-container" aria-label="Головна">
      <header className="screen-header">
        <h1 className="screen-title">WhereAmI?</h1>
        <StatusBadge label={isOnline ? 'Онлайн' : 'Офлайн'} tone="neutral" />
      </header>

      <ModeSwitcher mode={mode} panicTheme={panicTheme} onChange={onModeChange} />

      {mode === 'lost' && (
        <ProblemSelector
          activeProblems={activeProblems}
          onToggleProblem={onToggleProblem}
          onApplyProblemAction={onApplyProblemAction}
        />
      )}

      <button
        type="button"
        className="btn btn--primary"
        onClick={() => (firstRoute ? onContinueRoute(firstRoute.id) : onNavigate('builder'))}
      >
        Продовжити офлайн-маршрут
      </button>

      <div className="row-between">
        <h2 className="section-heading">Збережені поруч</h2>
        <div className="actions-row">
          <button
            type="button"
            className="btn btn--secondary btn--inline"
            onClick={() => onNavigate('phrases')}
          >
            Перекладач
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--inline"
            onClick={() => onNavigate('builder')}
          >
            Мій маршрут
          </button>
        </div>
      </div>

      {savedRoutes.length === 0 ? (
        <EmptyStateCard
          title="Немає збережених маршрутів"
          subtitle="Збережіть маршрут у конструкторі для доступу без інтернету."
          actionLabel="Перейти до конструктора"
          onAction={() => onNavigate('builder')}
        />
      ) : (
        savedRoutes.map((route) => (
          <article key={route.id} className="card">
            <div className="row-between">
              <h3 className="card__title">{route.title}</h3>
              <StatusBadge label="Збережено" tone="success" />
            </div>
            <p className="card__sub">
              {route.durationLabel} · {route.distanceLabel} · {route.budgetLabel}
            </p>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onContinueRoute(route.id)}
            >
              Відкрити покроково
            </button>
          </article>
        ))
      )}
    </section>
  );
}

export function MapScreen({
  places,
  selectedPlaceId,
  userLocation,
  gpsError,
  isOnline,
  onSelectPlace,
  onRequestGps,
  onToggleGpsError,
  onSelectManualOrigin,
  onAddPlaceToRoute,
}: {
  places: Place[];
  selectedPlaceId: string;
  userLocation: GeoPoint;
  gpsError: boolean;
  isOnline: boolean;
  onSelectPlace: (placeId: string) => void;
  onRequestGps: () => void;
  onToggleGpsError: () => void;
  onSelectManualOrigin: (placeId: string) => void;
  onAddPlaceToRoute: (placeId: string) => void;
}) {
  const [manualPickerOpen, setManualPickerOpen] = useState(false);
  const [manualQuery, setManualQuery] = useState('');
  const [mapQuery, setMapQuery] = useState('');
  const [tileStatus, setTileStatus] = useState<string | null>(null);
  const [isCachingTiles, setIsCachingTiles] = useState(false);

  const selectedPlace = places.find((p) => p.id === selectedPlaceId) ?? places[0];
  const realDistanceMeters = haversineMeters(userLocation, {
    lat: selectedPlace.lat,
    lng: selectedPlace.lng,
  });

  const normalizedMapQuery = mapQuery.trim().toLowerCase();
  const mapMatches = normalizedMapQuery
    ? places
        .filter(
          (p) =>
            p.name.toLowerCase().includes(normalizedMapQuery) ||
            p.landmark.toLowerCase().includes(normalizedMapQuery)
        )
        .slice(0, 6)
    : [];

  const routePreviewPath: GeoPoint[] = [
    userLocation,
    { lat: selectedPlace.lat, lng: selectedPlace.lng, label: selectedPlace.name },
  ];

  const handleDownloadOfflineMap = async () => {
    setIsCachingTiles(true);
    setTileStatus('Завантаження тайлів Житомира (OpenStreetMap) у кеш...');
    const result = await precacheAreaTiles(places.slice(0, 20), (cached, total) => {
      setTileStatus(`Кешовано ${cached} з ${total} тайлів карти Житомира`);
    });
    setIsCachingTiles(false);
    setTileStatus(
      result.cached > 0
        ? `Офлайн-карта Житомира готова (${result.cached}/${result.total} тайлів у кеші)`
        : 'Не вдалося завантажити тайли (перевірте інтернет перед виходом)'
    );
  };

  return (
    <section className="screen-container" aria-label="Локальна карта">
      <header className="screen-header">
        <h1 className="screen-title">Карта Житомира</h1>
        <StatusBadge
          label={isOnline ? `${places.length} точок · OSM` : `${places.length} точок · Offline`}
          tone={isOnline ? 'success' : 'neutral'}
        />
      </header>

      <input
        type="search"
        className="input-field"
        placeholder="Швидкий пошук по 220 орієнтирах Житомира..."
        aria-label="Швидкий пошук по орієнтирах Житомира"
        value={mapQuery}
        onChange={(e) => setMapQuery(e.target.value)}
      />

      {mapMatches.length > 0 && (
        <div className="chips-row" role="listbox" aria-label="Результати пошуку на карті">
          {mapMatches.map((place) => (
            <button
              key={place.id}
              type="button"
              className={`filter-chip ${place.id === selectedPlace.id ? 'filter-chip--active' : ''}`}
              onClick={() => {
                onSelectPlace(place.id);
                setMapQuery('');
              }}
            >
              {place.name}
            </button>
          ))}
        </div>
      )}

      {gpsError && (
        <ToastBanner
          tone="error"
          title="Геолокація недоступна"
          message="Увімкніть GPS або оберіть найближчий орієнтир вручну."
          actionLabel="Обрати орієнтир вручну"
          onAction={() => setManualPickerOpen(true)}
        />
      )}

      {tileStatus && (
        <ToastBanner
          tone="success"
          title="Офлайн-тайли карти"
          message={tileStatus}
        />
      )}

      <OfflineMap
        places={places}
        selectedPlaceId={selectedPlace.id}
        userLocation={userLocation}
        routePath={routePreviewPath}
        height={290}
        onSelectPlace={(id) => {
          onSelectPlace(id);
          setManualPickerOpen(false);
        }}
      />

      <div className="actions-row">
        <button type="button" className="btn btn--secondary btn--inline" onClick={onRequestGps}>
          Моє місцезнаходження (GPS)
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--inline"
          disabled={isCachingTiles}
          onClick={handleDownloadOfflineMap}
        >
          {isCachingTiles ? 'Кешування карти...' : 'Зберегти карту для офлайну'}
        </button>
      </div>

      {manualPickerOpen && (() => {
        const q = manualQuery.trim().toLowerCase();
        const manualMatches = (q
          ? places.filter(
              (p) =>
                p.name.toLowerCase().includes(q) ||
                p.landmark.toLowerCase().includes(q)
            )
          : places
        ).slice(0, 12);

        return (
          <div className="card">
            <input
              type="search"
              className="input-field"
              placeholder="Пошук найближчого орієнтиру по Житомиру..."
              aria-label="Пошук найближчого орієнтиру"
              value={manualQuery}
              onChange={(e) => setManualQuery(e.target.value)}
            />
            <h2 className="card__title">Оберіть ваш найближчий орієнтир</h2>
            <div className="chips-row">
              {manualMatches.length === 0 ? (
                <p className="card__sub">Орієнтир не знайдено. Спробуйте іншу вулицю або назву.</p>
              ) : (
                manualMatches.map((place) => (
                  <button
                    key={place.id}
                    type="button"
                    className="filter-chip"
                    onClick={() => {
                      onSelectManualOrigin(place.id);
                      setManualQuery('');
                      setManualPickerOpen(false);
                    }}
                  >
                    {place.name}
                  </button>
                ))
              )}
            </div>
          </div>
        );
      })()}

      <article className="card">
        <h2 className="card__title">{selectedPlace.name}</h2>
        <p className="card__meta-blue">
          {formatDistance(realDistanceMeters)} пішки · ~{formatWalkEta(realDistanceMeters)} від вас
        </p>
        <p className="card__sub">{selectedPlace.landmark}</p>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => onAddPlaceToRoute(selectedPlace.id)}
        >
          Додати в маршрут
        </button>
      </article>

      <button type="button" className="btn btn--secondary" onClick={onToggleGpsError}>
        {gpsError ? 'Відновити GPS (демо)' : 'Перевірити сценарій без GPS'}
      </button>
    </section>
  );
}

export function CatalogScreen({
  places,
  builderStopIds,
  userLocation,
  isGpsActive,
  onRequestGps,
  onAddPlace,
  onOpenItStepRoute,
}: {
  places: Place[];
  builderStopIds: string[];
  userLocation: GeoPoint;
  isGpsActive: boolean;
  onRequestGps: () => void;
  onAddPlace: (placeId: string) => void;
  onOpenItStepRoute: () => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<PlaceCategory>('Усе');
  const [isLoading, setIsLoading] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(30);

  const itStepPlace = places.find((p) => p.id === 'zh-it-step');
  const itStepMeters = itStepPlace
    ? haversineMeters(userLocation, { lat: itStepPlace.lat, lng: itStepPlace.lng })
    : 640;

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = places
    .map((place) => {
      const realMeters = haversineMeters(userLocation, { lat: place.lat, lng: place.lng });
      return {
        ...place,
        distanceMeters: realMeters,
        walkMinutes: Math.max(1, Math.round(realMeters / 75)),
        distanceLabel: `${formatDistance(realMeters)} пішки · ~${formatWalkEta(realMeters)}`,
      };
    })
    .filter((place) => {
      const matchesCategory = category === 'Усе' || place.category === category;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        place.name.toLowerCase().includes(normalizedQuery) ||
        place.landmark.toLowerCase().includes(normalizedQuery) ||
        place.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    })
    .sort((a, b) => {
      if (a.id === 'zh-it-step') return -1;
      if (b.id === 'zh-it-step') return 1;
      return a.distanceMeters - b.distanceMeters;
    });

  const visiblePlaces = filtered.slice(0, visibleLimit);

  const handleSimulateLoad = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 600);
  };

  return (
    <section className="screen-container" aria-label="Каталог місць">
      <header className="screen-header">
        <h1 className="screen-title">Орієнтири Житомира</h1>
        <StatusBadge
          label={
            normalizedQuery || category !== 'Усе'
              ? `Знайдено ${filtered.length} з ${places.length}`
              : `${places.length} місць · Offline`
          }
          tone="neutral"
        />
      </header>

      <article className="card card--summary-blue" aria-label="Закріплений маршрут">
        <div className="row-between">
          <h2 className="card__title">Маршрут: До академії IT STEP</h2>
          <StatusBadge label="Закріплено" tone="success" />
        </div>
        <p className="card__meta-blue">
          {formatDistance(itStepMeters)} пішки · ~{formatWalkEta(itStepMeters)} {isGpsActive ? 'від вашого GPS' : `від ${userLocation.label ?? 'орієнтиру'}`}
        </p>
        <p className="card__sub">Адреса: вул. Перемоги, 29 (біля Майдану Перемоги, Житомир)</p>
        <button type="button" className="btn btn--primary" onClick={onOpenItStepRoute}>
          Відкрити маршрут до IT STEP
        </button>
      </article>

      <input
        type="search"
        className="input-field"
        placeholder="Пошук за вулицею, районом або орієнтиром (напр. Київська, Політехніка, аптека)..."
        aria-label="Пошук місця або орієнтиру"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setVisibleLimit(30);
        }}
      />

      <div className="row-between">
        <div className="chips-row" role="group" aria-label="Фільтр категорій">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-chip ${category === cat ? 'filter-chip--active' : ''}`}
              onClick={() => {
                setCategory(cat);
                setVisibleLimit(30);
              }}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="actions-row">
          <button type="button" className="btn btn--secondary btn--inline" onClick={onRequestGps}>
            {isGpsActive ? 'GPS активний ✓' : 'Моє місцезнаходження (GPS)'}
          </button>
          <button type="button" className="btn btn--secondary btn--inline" onClick={handleSimulateLoad}>
            Оновити
          </button>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton title="Завантаження маршрутів..." />
      ) : filtered.length === 0 ? (
        <EmptyStateCard
          title="Нічого не знайдено"
          subtitle="Спробуйте іншу вулицю, район (Крошня, Польова, Богунія) або скиньте фільтр."
          actionLabel="Показати всі місця"
          onAction={() => {
            setQuery('');
            setCategory('Усе');
          }}
        />
      ) : (
        <>
          {visiblePlaces.map((place) => {
            const alreadyAdded = builderStopIds.includes(place.id);
            return (
              <article key={place.id} className="card">
                <div className="row-between">
                  <h2 className="card__title">{place.name}</h2>
                  <StatusBadge label={place.category} tone="neutral" />
                </div>
                <p className="card__meta-blue">{place.distanceLabel}</p>
                <p className="card__sub">{place.landmark}</p>
                <button
                  type="button"
                  className={`btn ${alreadyAdded ? 'btn--secondary' : 'btn--primary'}`}
                  onClick={() => onAddPlace(place.id)}
                >
                  {alreadyAdded ? 'Додано в маршрут (додати ще)' : 'Додати в маршрут'}
                </button>
              </article>
            );
          })}

          {filtered.length > visibleLimit && (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setVisibleLimit((prev) => prev + 40)}
            >
              Показати ще (показано {visiblePlaces.length} з {filtered.length})
            </button>
          )}
        </>
      )}
    </section>
  );
}

export function BuilderScreen({
  places,
  stopIds,
  justSaved,
  onRemoveStop,
  onSaveOffline,
  onStartRoute,
  onNavigateCatalog,
}: {
  places: Place[];
  stopIds: string[];
  justSaved: boolean;
  onRemoveStop: (index: number) => void;
  onSaveOffline: () => void;
  onStartRoute: () => void;
  onNavigateCatalog: () => void;
}) {
  const stops = stopIds
    .map((id) => places.find((p) => p.id === id))
    .filter((p): p is Place => Boolean(p));

  let totalMeters = 0;
  for (let i = 1; i < stops.length; i++) {
    totalMeters += haversineMeters(
      { lat: stops[i - 1].lat, lng: stops[i - 1].lng },
      { lat: stops[i].lat, lng: stops[i].lng }
    );
  }
  const totalBudget = stops.reduce((sum, p) => sum + p.estimatedCostUah, 0) + 100;

  return (
    <section className="screen-container" aria-label="Конструктор маршруту">
      <header className="screen-header">
        <h1 className="screen-title">Мій маршрут</h1>
        {justSaved && <StatusBadge label="Збережено" tone="success" />}
      </header>

      {justSaved && (
        <ToastBanner
          tone="success"
          title="Маршрут збережено для офлайну"
          message="Доступно без інтернету · 4.2 МБ у кеші пристрою."
        />
      )}

      {stops.length === 0 ? (
        <EmptyStateCard
          title="Маршрут порожній"
          subtitle="Додайте точки з каталогу або локальної карти, щоб зберегти маршрут офлайн."
          actionLabel="Відкрити каталог місць"
          onAction={onNavigateCatalog}
        />
      ) : (
        <>
          <div className="card card--summary-blue">
            <p className="card__meta-blue">
              Разом: {formatWalkEta(totalMeters)} · {formatDistance(totalMeters)}
            </p>
            <p className="card__sub">Бюджет (демо-оцінка): ~{totalBudget} ₴</p>
          </div>

          {stops.map((stop, idx) => (
            <div key={`${stop.id}-${idx}`} className="card">
              <div className="row-between">
                <h2 className="card__title">
                  {idx + 1}. {stop.name}
                </h2>
                <button
                  type="button"
                  className="btn btn--secondary btn--inline"
                  aria-label={`Видалити точку ${stop.name}`}
                  onClick={() => onRemoveStop(idx)}
                >
                  Прибрати
                </button>
              </div>
              <p className="card__sub">{stop.landmark}</p>
            </div>
          ))}

          <button type="button" className="btn btn--primary" onClick={onStartRoute}>
            Почати маршрут
          </button>
          <button type="button" className="btn btn--secondary" onClick={onSaveOffline}>
            Зберегти для офлайну
          </button>
        </>
      )}
    </section>
  );
}

export function GuideScreen({
  places,
  steps,
  stepIndex,
  mode,
  userLocation,
  onNext,
  onPrev,
  onBackToBuilder,
}: {
  places: Place[];
  steps: RouteStep[];
  stepIndex: number;
  mode: AppMode;
  userLocation: GeoPoint;
  onNext: () => void;
  onPrev: () => void;
  onBackToBuilder: () => void;
}) {
  const safeIndex = Math.min(Math.max(stepIndex, 0), Math.max(steps.length - 1, 0));
  const step = steps[safeIndex];

  if (!step) {
    return (
      <section className="screen-container">
        <EmptyStateCard
          title="Кроки маршруту відсутні"
          subtitle="Оберіть або створіть маршрут, щоб бачити покрокові підказки."
          actionLabel="До конструктора"
          onAction={onBackToBuilder}
        />
      </section>
    );
  }

  const routePath: GeoPoint[] = [
    userLocation,
    ...steps
      .filter((s): s is RouteStep & { lat: number; lng: number } => typeof s.lat === 'number' && typeof s.lng === 'number')
      .map((s) => ({ lat: s.lat, lng: s.lng, label: s.instruction })),
  ];

  const activeTargetPlace = places.find(
    (p) => step.lat !== undefined && step.lng !== undefined && Math.abs(p.lat - step.lat) < 0.001 && Math.abs(p.lng - step.lng) < 0.001
  );

  return (
    <section className="screen-container" aria-label="Покрокові підказки">
      <header className="screen-header">
        <h1 className="screen-title">
          Крок {safeIndex + 1} з {steps.length}
        </h1>
        <StatusBadge
          label={mode === 'lost' ? 'Я загубився' : 'Турист'}
          tone={mode === 'lost' ? 'danger' : 'neutral'}
        />
      </header>

      <OfflineMap
        places={places}
        selectedPlaceId={activeTargetPlace?.id}
        userLocation={userLocation}
        routePath={routePath}
        height={210}
      />

      <article className="card card--step-active">
        <h2 className="card__title">
          {step.directionIcon} {step.distanceLabel} · {step.instruction}
        </h2>
        <p className="card__sub">{step.landmark}</p>
        {isSpeechSupported() && (
          <div className="actions-row">
            <button
              type="button"
              className="btn btn--secondary btn--inline"
              onClick={() => speakText(`${step.distanceLabel}. ${step.instruction}. ${step.landmark}`, 'uk-UA')}
            >
              🔊 Озвучити підказку
            </button>
          </div>
        )}
      </article>

      <button
        type="button"
        className="btn btn--primary"
        onClick={safeIndex < steps.length - 1 ? onNext : onBackToBuilder}
      >
        {safeIndex < steps.length - 1 ? 'Далі' : 'Завершити маршрут'}
      </button>

      <button
        type="button"
        className="btn btn--secondary"
        onClick={safeIndex > 0 ? onPrev : onBackToBuilder}
      >
        Назад
      </button>
    </section>
  );
}

export function OfflineLibraryScreen({
  mode,
  places,
  routes,
  panicTheme,
  activeProblems,
  onToggleProblem,
  onApplyProblemAction,
  onToggleTheme,
  onOpenRoute,
  onDeleteRoute,
  onGoToBuilder,
}: {
  mode: AppMode;
  places: Place[];
  routes: SavedRoute[];
  panicTheme: boolean;
  activeProblems: CrisisProblemId[];
  onToggleProblem: (problem: CrisisProblemId) => void;
  onApplyProblemAction: (problem: CrisisProblemId) => void;
  onToggleTheme: () => void;
  onOpenRoute: (routeId: string) => void;
  onDeleteRoute: (routeId: string) => void;
  onGoToBuilder: () => void;
}) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [tileStats, setTileStats] = useState<{ cached: number; total: number } | null>(null);
  const [isCaching, setIsCaching] = useState(false);

  const corePlaces = places.slice(0, 15);

  useEffect(() => {
    getCachedTileStats(corePlaces).then(setTileStats).catch(() => {});
  }, []);

  const handleCacheAllTiles = async () => {
    setIsCaching(true);
    const res = await precacheAreaTiles(corePlaces, (cached, total) => {
      setTileStats({ cached, total });
    });
    setTileStats(res);
    setIsCaching(false);
  };

  const totalCacheMb = routes.reduce((sum, r) => sum + r.sizeMb, 0);
  const cacheBadgeLabel = routes.length > 0 ? `${totalCacheMb.toFixed(1)} МБ кешу` : '0 МБ кешу';
  const pendingRoute = routes.find((r) => r.id === pendingDeleteId);

  return (
    <section className="screen-container" aria-label="Офлайн-бібліотека">
      <header className="screen-header">
        <h1 className="screen-title">Офлайн-маршрути</h1>
        <div className="actions-row">
          <StatusBadge label={cacheBadgeLabel} tone="neutral" />
          <button type="button" className="btn btn--secondary btn--inline" onClick={onToggleTheme}>
            {panicTheme ? 'Світла тема' : 'Темна OLED-тема'}
          </button>
        </div>
      </header>

      {mode === 'lost' && (
        <ProblemSelector
          activeProblems={activeProblems}
          onToggleProblem={onToggleProblem}
          onApplyProblemAction={onApplyProblemAction}
        />
      )}

      <article className="card card--summary-blue">
        <div className="row-between">
          <h2 className="card__title">Офлайн-пакет Житомира</h2>
          <StatusBadge label="Готово до офлайну" tone="success" />
        </div>
        <p className="card__sub">
          • {places.length} орієнтирів Житомира та пошук — збережено локально
        </p>
        <p className="card__sub">
          • Закріплений маршрут до академії IT STEP (вул. Перемоги, 29) — доступний офлайн
        </p>
        <p className="card__meta-blue">
          {tileStats
            ? `Тайли карти Житомира (зуми 13–15): ${tileStats.cached}/${tileStats.total} у кеші`
            : 'Перевірка кешу карти...'}
        </p>
        <button
          type="button"
          className="btn btn--primary"
          disabled={isCaching}
          onClick={handleCacheAllTiles}
        >
          {isCaching ? 'Кешування карти Житомира...' : 'Завантажити / оновити карту Житомира офлайн'}
        </button>
      </article>

      {routes.length === 0 ? (
        <EmptyStateCard
          title="Немає збережених маршрутів"
          subtitle="Збережіть маршрут у конструкторі для доступу без інтернету."
          actionLabel="Перейти до конструктора"
          onAction={onGoToBuilder}
        />
      ) : (
        routes.map((route) => (
          <article key={route.id} className="card">
            <h2 className="card__title">{route.title}</h2>
            <p className="card__sub">
              {route.updatedLabel} · {route.sizeMb.toFixed(1)} МБ
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onOpenRoute(route.id)}
            >
              Відкрити без інтернету
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setPendingDeleteId(route.id)}
            >
              Видалити з кешу
            </button>
          </article>
        ))
      )}

      <div className="card">
        <p className="card__sub">Порада: збережіть запасний маршрут перед виходом та закешуйте карту на вкладці «Карта».</p>
      </div>

      <ConfirmationModal
        open={Boolean(pendingRoute)}
        title="Видалити офлайн-маршрут?"
        message={
          pendingRoute
            ? `Маршрут «${pendingRoute.title}» буде видалено з кешу.`
            : ''
        }
        onConfirm={() => {
          if (pendingDeleteId) onDeleteRoute(pendingDeleteId);
          setPendingDeleteId(null);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
    </section>
  );
}
