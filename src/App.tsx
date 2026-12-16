import { useEffect, useState } from 'react';
import { DesktopSidebar, MobileBottomBar } from './components/Navigation';
import { DEFAULT_ROUTE_STEPS, DEMO_PLACES } from './data/demoData';
import { PanicScreen, PhrasesScreen } from './screens/PanicScreens';
import {
  BuilderScreen,
  CatalogScreen,
  GuideScreen,
  HomeScreen,
  MapScreen,
  OfflineLibraryScreen,
} from './screens/TouristScreens';
import { AppMode, CrisisProblemId, GeoPoint, Place, RouteStep, SavedRoute, ScreenId } from './types';
import { buildDynamicRouteSteps, formatDistance, formatWalkEta, haversineMeters, precacheAreaTiles } from './utils/routing';
import {
  loadActiveRouteId,
  loadBuilderStopIds,
  loadManualLandmarkId,
  loadSavedMode,
  loadSavedRoutes,
  persistActiveRouteId,
  persistBuilderStopIds,
  persistManualLandmarkId,
  persistMode,
  persistSavedRoutes,
} from './utils/storage';

export function App() {
  const [mode, setMode] = useState<AppMode>(() => loadSavedMode());
  const [screen, setScreen] = useState<ScreenId>(() => (loadSavedMode() === 'lost' ? 'panic' : 'home'));
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const allPlaces = DEMO_PLACES;
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>(() => loadSavedRoutes());
  const [builderStopIds, setBuilderStopIds] = useState<string[]>(() => loadBuilderStopIds());
  const [activeRouteId, setActiveRouteId] = useState<string>(() => loadActiveRouteId());
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('zh-railway');
  const [manualLandmarkId, setManualLandmarkId] = useState<string>(() => loadManualLandmarkId());
  const [gpsCoords, setGpsCoords] = useState<GeoPoint | null>(null);
  const [gpsError, setGpsError] = useState<boolean>(false);
  const [dynamicSteps, setDynamicSteps] = useState<RouteStep[] | null>(null);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [darkTheme, setDarkTheme] = useState<boolean>(() => loadSavedMode() === 'lost');
  const [activeProblems, setActiveProblems] = useState<CrisisProblemId[]>([]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    if (navigator.onLine) {
      // Silently pre-cache Zhytomyr map tiles in background for immediate offline availability
      void precacheAreaTiles(DEMO_PLACES.slice(0, 15));
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const manualLandmark =
    allPlaces.find((p) => p.id === manualLandmarkId) ?? allPlaces[0];

  const userLocation: GeoPoint = gpsCoords ?? {
    lat: manualLandmark.lat,
    lng: manualLandmark.lng,
    label: manualLandmark.name,
  };

  const requestGpsLocation = () => {
    if (!('geolocation' in navigator)) {
      setGpsError(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsError(false);
        setGpsCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: `GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
        });
      },
      () => {
        setGpsError(true);
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
    );
  };

  const isPanicTheme = darkTheme || screen === 'panic';

  const handleModeChange = (nextMode: AppMode) => {
    setMode(nextMode);
    persistMode(nextMode);
    setDarkTheme(nextMode === 'lost');
    setScreen(nextMode === 'lost' ? 'panic' : 'home');
  };

  const handleNavigate = (nextScreen: ScreenId) => {
    setJustSaved(false);
    if (nextScreen === 'panic') {
      setMode('lost');
      persistMode('lost');
      setDarkTheme(true);
    } else if (nextScreen === 'home' && mode === 'lost') {
      setMode('tourist');
      persistMode('tourist');
      setDarkTheme(false);
    }
    setScreen(nextScreen);
  };

  const handleToggleProblem = (problem: CrisisProblemId) => {
    setActiveProblems((prev) =>
      prev.includes(problem) ? prev.filter((p) => p !== problem) : [...prev, problem]
    );
  };

  const handleApplyProblemAction = (problem: CrisisProblemId) => {
    if (problem === 'no_gps') {
      setGpsError(true);
      setDarkTheme(true);
      setScreen('map');
    } else if (problem === 'low_battery') {
      setDarkTheme(true);
    } else if (problem === 'no_internet') {
      setDarkTheme(true);
      setScreen('offline');
    } else if (problem === 'lost_in_city') {
      setMode('lost');
      persistMode('lost');
      setDarkTheme(true);
      setScreen('panic');
    } else if (problem === 'language_barrier') {
      setDarkTheme(true);
      setScreen('phrases');
    }
  };

  const handleAddPlaceToRoute = (placeId: string) => {
    const nextStops = [...builderStopIds, placeId];
    setBuilderStopIds(nextStops);
    persistBuilderStopIds(nextStops);
    setJustSaved(false);
    setScreen('builder');
  };

  const handleRemoveStop = (indexToRemove: number) => {
    const nextStops = builderStopIds.filter((_, idx) => idx !== indexToRemove);
    setBuilderStopIds(nextStops);
    persistBuilderStopIds(nextStops);
    setJustSaved(false);
  };

  const getBuilderStops = (): Place[] =>
    builderStopIds
      .map((id) => allPlaces.find((p) => p.id === id))
      .filter((p): p is Place => Boolean(p));

  const handleSaveOfflineRoute = () => {
    const stops = getBuilderStops();
    const firstStop = stops[0]?.name ?? 'Старе місто';
    const lastStop = stops[stops.length - 1]?.name ?? 'Вокзал';
    const title =
      stops.length > 1
        ? `${firstStop.split('·')[0].trim()} · ${lastStop.split('·')[0].trim()}`
        : firstStop;

    let totalMeters = 0;
    for (let i = 1; i < stops.length; i++) {
      totalMeters += haversineMeters(
        { lat: stops[i - 1].lat, lng: stops[i - 1].lng },
        { lat: stops[i].lat, lng: stops[i].lng }
      );
    }
    const totalBudget = stops.reduce((sum, p) => sum + p.estimatedCostUah, 0) + 100;
    const steps = buildDynamicRouteSteps(userLocation, stops);

    const newRoute: SavedRoute = {
      id: `route-${Date.now()}`,
      title,
      durationLabel: formatWalkEta(totalMeters),
      distanceLabel: formatDistance(totalMeters),
      budgetLabel: `~${totalBudget} ₴`,
      updatedLabel: 'Оновлено сьогодні',
      sizeMb: 4.2,
      stopIds: builderStopIds,
      steps: steps.length > 0 ? steps : DEFAULT_ROUTE_STEPS,
    };

    const nextRoutes = [newRoute, ...savedRoutes];
    setSavedRoutes(nextRoutes);
    persistSavedRoutes(nextRoutes);
    setActiveRouteId(newRoute.id);
    persistActiveRouteId(newRoute.id);
    setJustSaved(true);
  };

  const handleStartBuilderRoute = () => {
    const stops = getBuilderStops();
    const steps = buildDynamicRouteSteps(userLocation, stops);
    setDynamicSteps(steps.length > 0 ? steps : null);
    setStepIndex(0);
    setScreen('guide');
  };

  const handleOpenRoute = (routeId: string) => {
    setDynamicSteps(null);
    setActiveRouteId(routeId);
    persistActiveRouteId(routeId);
    setStepIndex(0);
    setScreen('guide');
  };

  const handleDeleteRoute = (routeId: string) => {
    const nextRoutes = savedRoutes.filter((r) => r.id !== routeId);
    setSavedRoutes(nextRoutes);
    persistSavedRoutes(nextRoutes);
  };

  const handleSelectLandmark = (placeId: string) => {
    setGpsCoords(null);
    setGpsError(false);
    setManualLandmarkId(placeId);
    persistManualLandmarkId(placeId);
  };

  const handleOpenSafeRoute = (safePlace: Place) => {
    const steps = buildDynamicRouteSteps(userLocation, [safePlace]);
    setDynamicSteps(steps);
    setStepIndex(0);
    setScreen('guide');
  };

  const activeRoute = savedRoutes.find((r) => r.id === activeRouteId) ?? savedRoutes[0];
  const activeSteps = dynamicSteps ?? activeRoute?.steps ?? DEFAULT_ROUTE_STEPS;

  return (
    <div className={`app-shell ${isPanicTheme ? 'app-shell--panic' : ''}`}>
      <DesktopSidebar activeScreen={screen} panicTheme={isPanicTheme} onNavigate={handleNavigate} />

      <main className="main-area">
        {screen === 'home' && (
          <HomeScreen
            mode={mode}
            isOnline={isOnline}
            panicTheme={isPanicTheme}
            activeProblems={activeProblems}
            savedRoutes={savedRoutes}
            onModeChange={handleModeChange}
            onToggleProblem={handleToggleProblem}
            onApplyProblemAction={handleApplyProblemAction}
            onContinueRoute={handleOpenRoute}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'map' && (
          <MapScreen
            places={allPlaces}
            selectedPlaceId={selectedPlaceId}
            userLocation={userLocation}
            gpsError={gpsError}
            isOnline={isOnline}
            onSelectPlace={setSelectedPlaceId}
            onRequestGps={requestGpsLocation}
            onToggleGpsError={() => setGpsError((prev) => !prev)}
            onSelectManualOrigin={handleSelectLandmark}
            onAddPlaceToRoute={handleAddPlaceToRoute}
          />
        )}

        {screen === 'catalog' && (
          <CatalogScreen
            places={allPlaces}
            builderStopIds={builderStopIds}
            userLocation={userLocation}
            isGpsActive={Boolean(gpsCoords)}
            onRequestGps={requestGpsLocation}
            onAddPlace={handleAddPlaceToRoute}
            onOpenItStepRoute={() => handleOpenRoute('route-zhytomyr-it-step')}
          />
        )}

        {screen === 'builder' && (
          <BuilderScreen
            places={allPlaces}
            stopIds={builderStopIds}
            justSaved={justSaved}
            onRemoveStop={handleRemoveStop}
            onSaveOffline={handleSaveOfflineRoute}
            onStartRoute={handleStartBuilderRoute}
            onNavigateCatalog={() => handleNavigate('catalog')}
          />
        )}

        {screen === 'guide' && (
          <GuideScreen
            places={allPlaces}
            steps={activeSteps}
            stepIndex={stepIndex}
            mode={mode}
            userLocation={userLocation}
            onNext={() => setStepIndex((prev) => Math.min(prev + 1, activeSteps.length - 1))}
            onPrev={() => setStepIndex((prev) => Math.max(prev - 1, 0))}
            onBackToBuilder={() => handleNavigate(mode === 'lost' ? 'panic' : 'builder')}
          />
        )}

        {screen === 'panic' && (
          <PanicScreen
            mode={mode}
            places={allPlaces}
            manualLandmarkId={manualLandmarkId}
            userLocation={userLocation}
            activeProblems={activeProblems}
            onModeChange={handleModeChange}
            onToggleProblem={handleToggleProblem}
            onApplyProblemAction={handleApplyProblemAction}
            onRequestGps={requestGpsLocation}
            onSelectLandmark={handleSelectLandmark}
            onOpenSafeRoute={handleOpenSafeRoute}
            onOpenPhrases={() => setScreen('phrases')}
          />
        )}

        {screen === 'phrases' && (
          <PhrasesScreen
            panicTheme={isPanicTheme}
            onBack={() => setScreen(mode === 'lost' ? 'panic' : 'home')}
          />
        )}

        {screen === 'offline' && (
          <OfflineLibraryScreen
            mode={mode}
            places={allPlaces}
            routes={savedRoutes}
            panicTheme={isPanicTheme}
            activeProblems={activeProblems}
            onToggleProblem={handleToggleProblem}
            onApplyProblemAction={handleApplyProblemAction}
            onToggleTheme={() => setDarkTheme((prev) => !prev)}
            onOpenRoute={handleOpenRoute}
            onDeleteRoute={handleDeleteRoute}
            onGoToBuilder={() => handleNavigate('builder')}
          />
        )}
      </main>

      <MobileBottomBar activeScreen={screen} panicTheme={isPanicTheme} onNavigate={handleNavigate} />
    </div>
  );
}

export default App;
