import type { LatLng } from '../types';

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';

export type GeocodeHit = LatLng & { label: string };

export async function geocodeUsPlace(query: string): Promise<GeocodeHit[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = new URL(NOMINATIM);
  url.searchParams.set('q', q);
  url.searchParams.set('format', 'json');
  url.searchParams.set('limit', '6');
  url.searchParams.set('countrycodes', 'us');
  const res = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Geocode failed (${res.status})`);
  const data = (await res.json()) as Array<{
    display_name: string;
    lat: string;
    lon: string;
  }>;
  return data.map((d) => ({
    label: shorten(d.display_name),
    lat: parseFloat(d.lat),
    lng: parseFloat(d.lon),
  }));
}

function shorten(name: string): string {
  const parts = name.split(',').map((p) => p.trim());
  if (parts.length >= 3) return `${parts[0]}, ${parts[parts.length - 3] || parts[1]}`;
  return parts.slice(0, 2).join(', ');
}

export function getBrowserLocation(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not available'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: 'My location',
        }),
      (err) => reject(new Error(err.message || 'Location denied')),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60_000 },
    );
  });
}
