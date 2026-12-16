import { GeoPoint, Place, RouteStep } from '../types';

const EARTH_RADIUS_M = 6371000;
const WALK_SPEED_M_PER_MIN = 75; // ~4.5 km/h

export function haversineMeters(a: GeoPoint, b: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  return Math.round(2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h)));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.max(10, Math.round(meters / 10) * 10)} м`;
  return `${(meters / 1000).toFixed(1)} км`;
}

export function formatWalkEta(meters: number): string {
  const mins = Math.max(1, Math.round(meters / WALK_SPEED_M_PER_MIN));
  if (mins < 60) return `${mins} хв`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h} год ${m} хв`;
}

export function computeBearingDegrees(from: GeoPoint, to: GeoPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const dLng = toRad(to.lng - from.lng);
  const lat1 = toRad(from.lat);
  const lat2 = toRad(to.lat);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function compassLabel(deg: number): string {
  const dirs = [
    'на північ',
    'на північний схід',
    'на схід',
    'на південний схід',
    'на південь',
    'на південний захід',
    'на захід',
    'на північний захід',
  ];
  return dirs[Math.round(deg / 45) % 8];
}

function turnDirectionIcon(prevBearing: number | null, nextBearing: number): '←' | '→' | '↑' {
  if (prevBearing === null) return '↑';
  const diff = ((nextBearing - prevBearing + 540) % 360) - 180;
  if (diff < -30) return '←';
  if (diff > 30) return '→';
  return '↑';
}

export function buildDynamicRouteSteps(origin: GeoPoint, stops: Place[]): RouteStep[] {
  if (stops.length === 0) return [];

  const steps: RouteStep[] = [];
  let current: GeoPoint = origin;
  let prevBearing: number | null = null;

  stops.forEach((stop, idx) => {
    const target: GeoPoint = { lat: stop.lat, lng: stop.lng };
    const dist = haversineMeters(current, target);
    const bearing = computeBearingDegrees(current, target);
    const icon = turnDirectionIcon(prevBearing, bearing);

    const turnText =
      icon === '←'
        ? `Поверніть ліворуч і йдіть ${compassLabel(bearing)} до «${stop.name}»`
        : icon === '→'
          ? `Поверніть праворуч і йдіть ${compassLabel(bearing)} до «${stop.name}»`
          : `Прямуйте ${compassLabel(bearing)} до «${stop.name}»`;

    steps.push({
      id: `dyn-step-${idx + 1}-${stop.id}`,
      directionIcon: icon,
      distanceLabel: formatDistance(dist),
      instruction: turnText,
      landmark: `${stop.landmark} (~${formatWalkEta(dist)} пішки)`,
      lat: stop.lat,
      lng: stop.lng,
    });

    prevBearing = bearing;
    current = target;
  });

  return steps;
}

export function findNearestSafePlace(origin: GeoPoint, places: Place[]): { place: Place; meters: number } {
  const safe = places.filter((p) => p.isSafePoint);
  const pool = safe.length > 0 ? safe : places;

  let best = pool[0];
  let bestDist = haversineMeters(origin, { lat: best.lat, lng: best.lng });

  for (const candidate of pool.slice(1)) {
    const d = haversineMeters(origin, { lat: candidate.lat, lng: candidate.lng });
    if (d < bestDist) {
      best = candidate;
      bestDist = d;
    }
  }

  return { place: best, meters: bestDist };
}

function latLngToTile(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const n = 2 ** zoom;
  const x = Math.floor(((lng + 180) / 360) * n);
  const latRad = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n);
  return { x, y };
}

export function buildTileUrlsForArea(places: Place[]): string[] {
  const lats = places.map((p) => p.lat);
  const lngs = places.map((p) => p.lng);
  const minLat = Math.min(...lats) - 0.004;
  const maxLat = Math.max(...lats) + 0.004;
  const minLng = Math.min(...lngs) - 0.006;
  const maxLng = Math.max(...lngs) + 0.006;

  const urls: string[] = [];
  for (const zoom of [13, 14, 15]) {
    const topLeft = latLngToTile(maxLat, minLng, zoom);
    const bottomRight = latLngToTile(minLat, maxLng, zoom);
    for (let x = topLeft.x; x <= bottomRight.x; x++) {
      for (let y = topLeft.y; y <= bottomRight.y; y++) {
        urls.push(`https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`);
      }
    }
  }
  return urls;
}

export async function getCachedTileStats(places: Place[]): Promise<{ cached: number; total: number }> {
  const urls = buildTileUrlsForArea(places);
  const total = urls.length;
  if (typeof caches === 'undefined') return { cached: 0, total };
  const cache = await caches.open('whereami-tiles-v1');
  let cached = 0;
  for (const url of urls) {
    if (await cache.match(url)) cached += 1;
  }
  return { cached, total };
}

export async function precacheAreaTiles(
  places: Place[],
  onProgress?: (cached: number, total: number) => void
): Promise<{ cached: number; total: number }> {
  const urls = buildTileUrlsForArea(places);
  const total = urls.length;
  if (typeof caches === 'undefined') return { cached: 0, total };

  const cache = await caches.open('whereami-tiles-v1');
  let cached = 0;

  for (const url of urls) {
    try {
      const existing = await cache.match(url);
      if (existing) {
        cached += 1;
      } else {
        const res = await fetch(url, { mode: 'cors' });
        if (res.ok) {
          await cache.put(url, res);
          cached += 1;
        }
      }
    } catch {
      // Ignore individual tile fetch failures (e.g. offline)
    }
    onProgress?.(cached, total);
  }

  return { cached, total };
}
