export type ScreenId =
  | 'home'
  | 'map'
  | 'catalog'
  | 'builder'
  | 'guide'
  | 'panic'
  | 'phrases'
  | 'offline';

export type AppMode = 'tourist' | 'lost';

export type CrisisProblemId = 'no_gps' | 'low_battery' | 'no_internet' | 'lost_in_city' | 'language_barrier';

export type PlaceCategory = 'Усе' | 'Транспорт' | 'Безпека' | 'Їжа';

export interface GeoPoint {
  lat: number;
  lng: number;
  label?: string;
}

export interface Place {
  id: string;
  name: string;
  distanceLabel: string;
  distanceMeters: number;
  walkMinutes: number;
  estimatedCostUah: number;
  landmark: string;
  category: Exclude<PlaceCategory, 'Усе'>;
  isSafePoint?: boolean;
  isCustom?: boolean;
  lat: number;
  lng: number;
}

export interface RouteStep {
  id: string;
  directionIcon: '←' | '→' | '↑';
  distanceLabel: string;
  instruction: string;
  landmark: string;
  lat?: number;
  lng?: number;
}

export interface SavedRoute {
  id: string;
  title: string;
  durationLabel: string;
  distanceLabel: string;
  budgetLabel: string;
  updatedLabel: string;
  sizeMb: number;
  stopIds: string[];
  steps: RouteStep[];
}

export interface PhraseItem {
  id: string;
  english: string;
  phonetic: string;
  ukrainian: string;
  contextTag: string;
}

export interface EmergencyNumber {
  number: string;
  label: string;
  note: string;
}
