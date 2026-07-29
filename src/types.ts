export type Airport = {
  id: string;
  name: string;
  icao: string;
  iata?: string;
  type: string;
  city: string;
  state: string;
  status: string;
  private: boolean;
  military: string;
  elevFt: number | null;
  iap: boolean;
  usHigh?: boolean;
  usLow?: boolean;
  scheduled?: boolean;
  longestRunwayFt?: number | null;
  majorHub?: boolean;
  wikipedia?: string;
  homeLink?: string;
  lat: number;
  lng: number;
  /** Populated client-side when sorting by distance */
  distanceMi?: number;
};

export type AirportPayload = {
  source: string;
  attribution: string;
  updated: string;
  count: number;
  majorHubCount?: number;
  airports: Airport[];
};

export type LatLng = { lat: number; lng: number; label?: string };

export const TYPE_LABELS: Record<string, string> = {
  AD: 'Airport',
  HP: 'Heliport',
  SP: 'Seaplane base',
  UL: 'Ultralight',
  GL: 'Gliderport',
  BP: 'Balloonport',
};

/** Lower 48 + DC (excludes AK, HI, territories) */
export function isConus(a: Airport): boolean {
  if (['AK', 'HI', 'PR', 'VI', 'GU', 'AS', 'MP'].includes(a.state)) return false;
  return a.lat >= 24.3 && a.lat <= 49.5 && a.lng >= -125 && a.lng <= -66.5;
}

export function haversineMi(a: LatLng, b: LatLng): number {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function airportDetailLinks(a: Airport): {
  label: string;
  href: string;
}[] {
  const links: { label: string; href: string }[] = [];
  const ident = encodeURIComponent(a.id);
  const icao = a.icao ? encodeURIComponent(a.icao) : '';

  // FAA Airport Data & Information Portal search
  links.push({
    label: 'FAA ADIP',
    href: `https://adip.faa.gov/agis/public/#/airportSearch/advanced`,
  });
  // AirNav prefers ICAO or local ID
  const airnavId = a.icao || (a.id.length === 3 ? `K${a.id}` : a.id);
  links.push({
    label: 'AirNav',
    href: `https://www.airnav.com/airport/${encodeURIComponent(airnavId)}`,
  });
  if (a.wikipedia) {
    links.push({ label: 'Wikipedia', href: a.wikipedia });
  }
  if (a.homeLink) {
    links.push({ label: 'Official site', href: a.homeLink });
  }
  // SkyVector charts
  links.push({
    label: 'SkyVector',
    href: `https://skyvector.com/airport/${icao || ident}`,
  });
  // Google Maps pin
  links.push({
    label: 'Google Maps',
    href: `https://www.google.com/maps/search/?api=1&query=${a.lat},${a.lng}`,
  });
  return links;
}
