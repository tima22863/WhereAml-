import { DEFAULT_BUILDER_STOP_IDS, DEFAULT_SAVED_ROUTES } from '../data/demoData';
import { AppMode, SavedRoute } from '../types';

const KEYS = {
  savedRoutes: 'whereami_saved_routes_v1',
  builderStops: 'whereami_builder_stops_v1',
  activeRouteId: 'whereami_active_route_id_v1',
  mode: 'whereami_app_mode_v1',
  landmarkId: 'whereami_manual_landmark_v1',
} as const;

export function loadSavedRoutes(): SavedRoute[] {
  try {
    const raw = localStorage.getItem(KEYS.savedRoutes);
    if (!raw) return DEFAULT_SAVED_ROUTES;
    const parsed = JSON.parse(raw) as SavedRoute[];
    return Array.isArray(parsed) ? parsed : DEFAULT_SAVED_ROUTES;
  } catch {
    return DEFAULT_SAVED_ROUTES;
  }
}

export function persistSavedRoutes(routes: SavedRoute[]): void {
  try {
    localStorage.setItem(KEYS.savedRoutes, JSON.stringify(routes));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function loadBuilderStopIds(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.builderStops);
    if (!raw) return DEFAULT_BUILDER_STOP_IDS;
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : DEFAULT_BUILDER_STOP_IDS;
  } catch {
    return DEFAULT_BUILDER_STOP_IDS;
  }
}

export function persistBuilderStopIds(stopIds: string[]): void {
  try {
    localStorage.setItem(KEYS.builderStops, JSON.stringify(stopIds));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveRouteId(): string {
  try {
    return localStorage.getItem(KEYS.activeRouteId) ?? DEFAULT_SAVED_ROUTES[0].id;
  } catch {
    return DEFAULT_SAVED_ROUTES[0].id;
  }
}

export function persistActiveRouteId(routeId: string): void {
  try {
    localStorage.setItem(KEYS.activeRouteId, routeId);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSavedMode(): AppMode {
  try {
    const val = localStorage.getItem(KEYS.mode);
    return val === 'lost' ? 'lost' : 'tourist';
  } catch {
    return 'tourist';
  }
}

export function persistMode(mode: AppMode): void {
  try {
    localStorage.setItem(KEYS.mode, mode);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadManualLandmarkId(): string {
  try {
    return localStorage.getItem(KEYS.landmarkId) ?? 'main-post';
  } catch {
    return 'main-post';
  }
}

export function persistManualLandmarkId(id: string): void {
  try {
    localStorage.setItem(KEYS.landmarkId, id);
  } catch {
    // Ignore storage quota errors
  }
}
