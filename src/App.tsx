import { useCallback, useEffect, useMemo, useState } from 'react';
import AirportMap from './components/AirportMap';
import ComparePanel from './components/ComparePanel';
import Sidebar from './components/Sidebar';
import { getBrowserLocation, geocodeUsPlace } from './lib/geo';
import {
  haversineMi,
  isConus,
  type Airport,
  type AirportPayload,
  type LatLng,
} from './types';

export default function App() {
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState({
    source: '',
    updated: '',
    attribution: '',
    majorHubCount: 0,
  });

  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('AD');
  const [publicOnly, setPublicOnly] = useState(true);
  const [operationalOnly, setOperationalOnly] = useState(true);
  const [conusOnly, setConusOnly] = useState(true);
  const [majorHubsOnly, setMajorHubsOnly] = useState(false);
  const [minRunwayFt, setMinRunwayFt] = useState(0);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [compareA, setCompareA] = useState<string | null>(null);
  const [compareB, setCompareB] = useState<string | null>(null);

  const [origin, setOrigin] = useState<LatLng | null>(null);
  const [nearestLimit, setNearestLimit] = useState(25);
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [cityQuery, setCityQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${import.meta.env.BASE_URL}data/us-airports.json`,
        );
        if (!res.ok) throw new Error(`Load failed (${res.status})`);
        const data = (await res.json()) as AirportPayload;
        if (!cancelled) {
          setAirports(data.airports ?? []);
          setMeta({
            source: data.source || 'FAA',
            updated: data.updated || '',
            attribution: data.attribution || 'FAA',
            majorHubCount: data.majorHubCount ?? 0,
          });
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Load failed');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const states = useMemo(() => {
    const s = new Set(airports.map((a) => a.state).filter(Boolean));
    return Array.from(s).sort();
  }, [airports]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = airports.filter((a) => {
      if (conusOnly && !isConus(a)) return false;
      if (stateFilter && a.state !== stateFilter) return false;
      if (typeFilter && a.type !== typeFilter) return false;
      if (publicOnly && a.private) return false;
      if (operationalOnly && a.status !== 'OPERATIONAL') return false;
      if (majorHubsOnly && !a.majorHub) return false;
      if (minRunwayFt > 0 && (a.longestRunwayFt ?? 0) < minRunwayFt)
        return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.icao.toLowerCase().includes(q) ||
        (a.iata || '').toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.state.toLowerCase().includes(q)
      );
    });

    if (origin) {
      list = list
        .map((a) => ({
          ...a,
          distanceMi: haversineMi(origin, a),
        }))
        .sort((a, b) => (a.distanceMi ?? 0) - (b.distanceMi ?? 0));
      if (nearestLimit > 0) {
        list = list.slice(0, nearestLimit);
      }
    }

    return list;
  }, [
    airports,
    query,
    stateFilter,
    typeFilter,
    publicOnly,
    operationalOnly,
    conusOnly,
    majorHubsOnly,
    minRunwayFt,
    origin,
    nearestLimit,
  ]);

  const selected =
    filtered.find((a) => a.id === selectedId) ??
    airports.find((a) => a.id === selectedId) ??
    null;

  const compareAirportA =
    airports.find((a) => a.id === compareA) ?? null;
  const compareAirportB =
    airports.find((a) => a.id === compareB) ?? null;

  const onAddToCompare = useCallback((id: string) => {
    setCompareA((prevA) => {
      if (!prevA) return id;
      if (prevA === id) return prevA;
      setCompareB((prevB) => (prevB === id ? prevB : id));
      return prevA;
    });
  }, []);

  const useMyLocation = async () => {
    setGeoBusy(true);
    setGeoError(null);
    try {
      const loc = await getBrowserLocation();
      setOrigin(loc);
      setCityQuery('');
    } catch (e) {
      setGeoError(e instanceof Error ? e.message : 'Location failed');
    } finally {
      setGeoBusy(false);
    }
  };

  const searchCity = async () => {
    if (cityQuery.trim().length < 2) return;
    setGeoBusy(true);
    setGeoError(null);
    try {
      const hits = await geocodeUsPlace(cityQuery);
      if (!hits.length) {
        setGeoError('No places found');
        return;
      }
      setOrigin(hits[0]);
    } catch (e) {
      setGeoError(e instanceof Error ? e.message : 'Search failed');
    } finally {
      setGeoBusy(false);
    }
  };

  return (
    <div className="flex h-[100dvh] min-h-0 flex-col overflow-hidden lg:flex-row">
      <div className="flex h-[52dvh] min-h-0 w-full shrink-0 flex-col overflow-hidden border-b border-white/10 p-3 sm:p-4 lg:h-full lg:w-[420px] lg:border-b-0 lg:border-r">
        <Sidebar
          totalCount={airports.length}
          filteredCount={filtered.length}
          loading={loading}
          error={error}
          meta={meta}
          query={query}
          onQuery={setQuery}
          stateFilter={stateFilter}
          onStateFilter={setStateFilter}
          states={states}
          typeFilter={typeFilter}
          onTypeFilter={setTypeFilter}
          publicOnly={publicOnly}
          onPublicOnly={setPublicOnly}
          operationalOnly={operationalOnly}
          onOperationalOnly={setOperationalOnly}
          conusOnly={conusOnly}
          onConusOnly={setConusOnly}
          majorHubsOnly={majorHubsOnly}
          onMajorHubsOnly={setMajorHubsOnly}
          minRunwayFt={minRunwayFt}
          onMinRunwayFt={setMinRunwayFt}
          airports={filtered}
          selectedId={selectedId}
          onSelect={setSelectedId}
          selected={selected}
          onAddToCompare={onAddToCompare}
          origin={origin}
          onClearOrigin={() => setOrigin(null)}
          nearestLimit={nearestLimit}
          onNearestLimit={setNearestLimit}
          cityQuery={cityQuery}
          onCityQuery={setCityQuery}
          onSearchCity={() => void searchCity()}
          onUseMyLocation={() => void useMyLocation()}
          geoBusy={geoBusy}
          geoError={geoError}
          comparePanel={
            <ComparePanel
              a={compareAirportA}
              b={compareAirportB}
              onClear={() => {
                setCompareA(null);
                setCompareB(null);
              }}
              onSwap={() => {
                setCompareA(compareB);
                setCompareB(compareA);
              }}
            />
          }
        />
      </div>
      <main className="relative min-h-0 flex-1 p-2 sm:p-3">
        {loading && (
          <div className="absolute top-5 right-5 z-[1100] rounded-xl border border-white/10 bg-black/80 px-3 py-2 text-xs text-slate-300">
            Loading FAA airport data…
          </div>
        )}
        <AirportMap
          airports={filtered}
          selectedId={selectedId}
          onSelect={setSelectedId}
          conusOnly={conusOnly}
          origin={origin}
          compareIds={[compareA, compareB].filter(Boolean) as string[]}
        />
      </main>
    </div>
  );
}
