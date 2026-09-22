import { useEffect, useMemo } from 'react';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'maplibre-gl/dist/maplibre-gl.css';
import '@maplibre/maplibre-gl-leaflet';
import { TYPE_LABELS, type Airport, type LatLng } from '../types';

/** CARTO raster tiles watermark every request that lacks an API key. */
const BASEMAP_STYLE = 'https://tiles.openfreemap.org/styles/bright';

function Basemap() {
  const map = useMap();
  useEffect(() => {
    const layer = L.maplibreGL({ style: BASEMAP_STYLE }).addTo(map);
    return () => {
      if (map.hasLayer(layer)) map.removeLayer(layer);
    };
  }, [map]);
  return null;
}

const airportIcon = L.divIcon({
  className: 'ap-marker',
  html: `<div style="
    width:12px;height:12px;border-radius:50%;
    background:#0ea5e9;border:2px solid #fff;
    box-shadow:0 1px 4px rgba(0,0,0,.35);
  "></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6],
});

const hubIcon = L.divIcon({
  className: 'ap-marker-hub',
  html: `<div style="
    width:14px;height:14px;border-radius:50%;
    background:#8b5cf6;border:2px solid #fff;
    box-shadow:0 1px 4px rgba(0,0,0,.35);
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const selectedIcon = L.divIcon({
  className: 'ap-marker-sel',
  html: `<div style="
    width:18px;height:18px;border-radius:50%;
    background:#f59e0b;border:2px solid #fff;
    box-shadow:0 2px 8px rgba(0,0,0,.4);
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const compareIcon = L.divIcon({
  className: 'ap-marker-cmp',
  html: `<div style="
    width:16px;height:16px;border-radius:50%;
    background:#a855f7;border:2px solid #fff;
    box-shadow:0 2px 6px rgba(0,0,0,.4);
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const originIcon = L.divIcon({
  className: 'ap-marker-origin',
  html: `<div style="
    width:16px;height:16px;border-radius:50%;
    background:#10b981;border:2px solid #fff;
    box-shadow:0 2px 6px rgba(0,0,0,.4);
  "></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function FitBounds({
  airports,
  conusOnly,
  origin,
}: {
  airports: Airport[];
  conusOnly: boolean;
  origin: LatLng | null;
}) {
  const map = useMap();
  useEffect(() => {
    if (origin && airports.length > 0) {
      const pts: L.LatLngExpression[] = [
        [origin.lat, origin.lng],
        ...airports.slice(0, 50).map((a) => [a.lat, a.lng] as [number, number]),
      ];
      map.fitBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom: 10 });
      return;
    }
    if (airports.length === 0) {
      if (conusOnly) {
        map.fitBounds(L.latLngBounds([24.5, -125], [49.5, -66.5]), {
          padding: [24, 24],
        });
      } else {
        map.setView([39.5, -98], 4);
      }
      return;
    }
    if (airports.length === 1) {
      map.flyTo([airports[0].lat, airports[0].lng], 10, { duration: 0.5 });
      return;
    }
    const sample =
      airports.length > 2000
        ? airports.filter((_, i) => i % Math.ceil(airports.length / 1500) === 0)
        : airports;
    const bounds = L.latLngBounds(
      sample.map((a) => [a.lat, a.lng] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 8 });
  }, [map, airports, conusOnly, origin]);
  return null;
}

function FocusSelected({ airport }: { airport: Airport | null }) {
  const map = useMap();
  useEffect(() => {
    if (airport) {
      map.flyTo([airport.lat, airport.lng], 11, { duration: 0.6 });
    }
  }, [map, airport]);
  return null;
}

type Props = {
  airports: Airport[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  conusOnly: boolean;
  origin: LatLng | null;
  compareIds: string[];
};

export default function AirportMap({
  airports,
  selectedId,
  onSelect,
  conusOnly,
  origin,
  compareIds,
}: Props) {
  const selected = useMemo(
    () => airports.find((a) => a.id === selectedId) ?? null,
    [airports, selectedId],
  );

  const compareSet = useMemo(() => new Set(compareIds), [compareIds]);

  const renderList = useMemo(() => {
    if (airports.length <= 8000) return airports;
    return airports.slice(0, 8000);
  }, [airports]);

  return (
    <div className="relative h-full min-h-[320px] w-full overflow-hidden rounded-2xl border border-slate-300/30 shadow-xl">
      <MapContainer
        center={[39.5, -98]}
        zoom={4}
        minZoom={3}
        maxZoom={18}
        scrollWheelZoom
        className="h-full w-full"
        style={{ background: '#dce6f0' }}
      >
        <Basemap />
        <FitBounds
          airports={airports}
          conusOnly={conusOnly}
          origin={origin}
        />
        <FocusSelected airport={selected} />

        {origin && (
          <>
            <Marker position={[origin.lat, origin.lng]} icon={originIcon}>
              <Popup>
                <div className="text-slate-900">
                  <p className="font-semibold text-emerald-700">Origin</p>
                  <p className="text-xs">{origin.label || 'My location'}</p>
                </div>
              </Popup>
            </Marker>
            {/* subtle radius ring ~50 mi for context when nearest mode */}
            <CircleMarker
              center={[origin.lat, origin.lng]}
              radius={8}
              pathOptions={{
                color: '#10b981',
                fillColor: '#10b981',
                fillOpacity: 0.15,
                weight: 1,
              }}
            />
          </>
        )}

        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={45}
          showCoverageOnHover={false}
          spiderfyOnMaxZoom
        >
          {renderList.map((a) => {
            const isSel = a.id === selectedId;
            const isCmp = compareSet.has(a.id);
            const icon = isSel
              ? selectedIcon
              : isCmp
                ? compareIcon
                : a.majorHub
                  ? hubIcon
                  : airportIcon;
            return (
              <Marker
                key={`${a.id}-${a.lat}-${a.lng}`}
                position={[a.lat, a.lng]}
                icon={icon}
                eventHandlers={{
                  click: () => onSelect(a.id),
                }}
              >
                <Popup>
                  <div className="min-w-[170px] text-slate-900">
                    <p className="font-semibold text-sky-800">{a.name}</p>
                    <p className="text-xs text-slate-600">
                      {a.id}
                      {a.iata ? ` · ${a.iata}` : ''}
                      {a.icao ? ` · ${a.icao}` : ''} ·{' '}
                      {TYPE_LABELS[a.type] || a.type}
                    </p>
                    <p className="text-xs text-slate-600">
                      {[a.city, a.state].filter(Boolean).join(', ')}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {a.private ? 'Private' : 'Public'} · {a.status}
                      {a.majorHub ? ' · hub' : ''}
                      {a.distanceMi != null
                        ? ` · ${a.distanceMi.toFixed(0)} mi`
                        : ''}
                    </p>
                    {a.longestRunwayFt ? (
                      <p className="text-[11px] text-slate-500">
                        Longest rwy {a.longestRunwayFt.toLocaleString()} ft
                      </p>
                    ) : null}
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MarkerClusterGroup>
      </MapContainer>

      <div className="pointer-events-none absolute bottom-3 left-3 z-[1000] flex flex-wrap gap-1.5">
        <Legend color="#0ea5e9" label="Airport" />
        <Legend color="#8b5cf6" label="Major hub" />
        <Legend color="#10b981" label="Origin" />
        <Legend color="#f59e0b" label="Selected" />
      </div>

      {airports.length > 8000 && (
        <div className="pointer-events-none absolute bottom-3 right-3 z-[1000] rounded-full bg-black/70 px-3 py-1 text-[11px] text-white/90">
          Showing 8,000 of {airports.length.toLocaleString()} — narrow filters
        </div>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] text-white/90">
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ background: color }}
      />
      {label}
    </span>
  );
}
