import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { GeoPoint, Place } from '../types';

export function OfflineMap({
  places,
  selectedPlaceId,
  userLocation,
  routePath,
  height = 280,
  onSelectPlace,
}: {
  places: Place[];
  selectedPlaceId?: string;
  userLocation?: GeoPoint | null;
  routePath?: GeoPoint[];
  height?: number;
  onSelectPlace?: (placeId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [50.4475, 30.515],
      zoom: 14,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      minZoom: 11,
      crossOrigin: 'anonymous',
      attribution: '© OpenStreetMap',
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Draw active offline route polyline
    if (routePath && routePath.length >= 2) {
      L.polyline(
        routePath.map((pt) => [pt.lat, pt.lng] as [number, number]),
        {
          color: '#1254c9',
          weight: 5,
          opacity: 0.9,
          dashArray: '8 6',
        }
      ).addTo(group);
    }

    // Draw place markers
    places.forEach((place, idx) => {
      const isSelected = place.id === selectedPlaceId;
      const marker = L.circleMarker([place.lat, place.lng], {
        radius: isSelected ? 11 : 8,
        color: '#ffffff',
        weight: 2.5,
        fillColor: isSelected ? '#1254c9' : place.isSafePoint ? '#15803d' : '#334155',
        fillOpacity: 1,
      }).addTo(group);

      marker.bindTooltip(`${idx + 1}. ${place.name}`, {
        direction: 'top',
        offset: [0, -8],
      });

      if (onSelectPlace) {
        marker.on('click', () => onSelectPlace(place.id));
      }
    });

    // Draw user location marker (GPS or manual landmark)
    if (userLocation) {
      L.circleMarker([userLocation.lat, userLocation.lng], {
        radius: 9,
        color: '#ffffff',
        weight: 3,
        fillColor: '#ef4444',
        fillOpacity: 1,
      })
        .bindTooltip(userLocation.label ?? 'Ви зараз тут', { direction: 'top' })
        .addTo(group);
    }

    // Center / fit view cleanly
    if (routePath && routePath.length >= 2) {
      const bounds = L.latLngBounds(routePath.map((p) => [p.lat, p.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 15 });
    } else if (selectedPlaceId) {
      const sel = places.find((p) => p.id === selectedPlaceId);
      if (sel) {
        map.setView([sel.lat, sel.lng], 15, { animate: true });
      }
    }
  }, [places, selectedPlaceId, userLocation, routePath, onSelectPlace]);

  return (
    <div className="leaflet-map-wrapper" style={{ height }}>
      <div ref={containerRef} className="leaflet-map-box" aria-label="Інтерактивна офлайн-карта" />
    </div>
  );
}
