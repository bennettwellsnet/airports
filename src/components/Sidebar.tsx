import type { ReactNode } from 'react';
import {
  airportDetailLinks,
  TYPE_LABELS,
  type Airport,
  type LatLng,
} from '../types';

type Props = {
  totalCount: number;
  filteredCount: number;
  loading: boolean;
  error: string | null;
  meta: {
    source: string;
    updated: string;
    attribution: string;
    majorHubCount: number;
  };
  query: string;
  onQuery: (q: string) => void;
  stateFilter: string;
  onStateFilter: (s: string) => void;
  states: string[];
  typeFilter: string;
  onTypeFilter: (t: string) => void;
  publicOnly: boolean;
  onPublicOnly: (v: boolean) => void;
  operationalOnly: boolean;
  onOperationalOnly: (v: boolean) => void;
  conusOnly: boolean;
  onConusOnly: (v: boolean) => void;
  majorHubsOnly: boolean;
  onMajorHubsOnly: (v: boolean) => void;
  minRunwayFt: number;
  onMinRunwayFt: (n: number) => void;
  airports: Airport[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  selected: Airport | null;
  onAddToCompare: (id: string) => void;
  origin: LatLng | null;
  onClearOrigin: () => void;
  nearestLimit: number;
  onNearestLimit: (n: number) => void;
  cityQuery: string;
  onCityQuery: (q: string) => void;
  onSearchCity: () => void;
  onUseMyLocation: () => void;
  geoBusy: boolean;
  geoError: string | null;
  comparePanel: ReactNode;
};

export default function Sidebar({
  totalCount,
  filteredCount,
  loading,
  error,
  meta,
  query,
  onQuery,
  stateFilter,
  onStateFilter,
  states,
  typeFilter,
  onTypeFilter,
  publicOnly,
  onPublicOnly,
  operationalOnly,
  onOperationalOnly,
  conusOnly,
  onConusOnly,
  majorHubsOnly,
  onMajorHubsOnly,
  minRunwayFt,
  onMinRunwayFt,
  airports,
  selectedId,
  onSelect,
  selected,
  onAddToCompare,
  origin,
  onClearOrigin,
  nearestLimit,
  onNearestLimit,
  cityQuery,
  onCityQuery,
  onSearchCity,
  onUseMyLocation,
  geoBusy,
  geoError,
  comparePanel,
}: Props) {
  const links = selected ? airportDetailLinks(selected) : [];

  return (
    <aside className="flex h-full min-h-0 flex-col gap-3 overflow-hidden">
      <header className="shrink-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-400">
          FAA · United States
        </p>
        <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-white">
          US Airports Map
        </h1>
        <p className="mt-1 text-[11px] text-slate-500">
          {loading
            ? 'Loading…'
            : `${filteredCount.toLocaleString()} shown · ${totalCount.toLocaleString()} total`}
          {meta.majorHubCount
            ? ` · ${meta.majorHubCount.toLocaleString()} major hubs`
            : ''}
          {meta.updated ? ` · data ${meta.updated}` : ''}
        </p>
        <p className="mt-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-[11px] font-medium leading-snug text-amber-100/95">
          Not for flight navigation. Visualization only — verify with official
          FAA charts and NOTAMs.
        </p>
        {error && <p className="mt-1 text-xs text-amber-400">{error}</p>}
      </header>

      {/* Distance from me */}
      <section className="shrink-0 space-y-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-3">
        <h2 className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/90">
          Distance from me
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onUseMyLocation}
            disabled={geoBusy}
            className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
          >
            {geoBusy ? '…' : 'Use my location'}
          </button>
          <select
            value={nearestLimit}
            onChange={(e) => onNearestLimit(Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-slate-900/80 px-2 py-2 text-xs text-white"
            title="Nearest N airports"
          >
            <option value={10}>Nearest 10</option>
            <option value={25}>Nearest 25</option>
            <option value={50}>Nearest 50</option>
            <option value={100}>Nearest 100</option>
            <option value={0}>All (sorted)</option>
          </select>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={cityQuery}
            onChange={(e) => onCityQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onSearchCity();
              }
            }}
            placeholder="Or city / address…"
            className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500"
          />
          <button
            type="button"
            onClick={onSearchCity}
            disabled={geoBusy || cityQuery.trim().length < 2}
            className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-40"
          >
            Go
          </button>
        </div>
        {origin && (
          <div className="flex items-center justify-between gap-2 text-[11px] text-emerald-200/90">
            <span className="truncate">
              From: {origin.label || `${origin.lat.toFixed(3)}, ${origin.lng.toFixed(3)}`}
            </span>
            <button
              type="button"
              onClick={onClearOrigin}
              className="shrink-0 underline text-slate-400 hover:text-white"
            >
              Clear
            </button>
          </div>
        )}
        {geoError && (
          <p className="text-[11px] text-amber-400">{geoError}</p>
        )}
      </section>

      <section className="shrink-0 space-y-2 rounded-2xl border border-white/10 bg-white/5 p-3">
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search name, ID, IATA, ICAO, city…"
          className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-500/40"
        />
        <div className="flex flex-wrap gap-2">
          <select
            value={stateFilter}
            onChange={(e) => onStateFilter(e.target.value)}
            className="min-w-[4.5rem] flex-1 rounded-xl border border-white/10 bg-slate-900/80 px-2 py-2 text-sm text-white"
          >
            <option value="">All states</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => onTypeFilter(e.target.value)}
            className="min-w-[7rem] flex-1 rounded-xl border border-white/10 bg-slate-900/80 px-2 py-2 text-sm text-white"
          >
            <option value="">All types</option>
            {Object.entries(TYPE_LABELS).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5 text-sm text-slate-200">
          <Toggle
            checked={majorHubsOnly}
            onChange={onMajorHubsOnly}
            label="Major / commercial hubs only"
          />
          <label className="flex items-center justify-between gap-2 text-xs text-slate-300">
            <span>Min runway</span>
            <select
              value={minRunwayFt}
              onChange={(e) => onMinRunwayFt(Number(e.target.value))}
              className="rounded-lg border border-white/10 bg-slate-900 px-2 py-1 text-xs text-white"
            >
              <option value={0}>Any</option>
              <option value={3000}>≥ 3,000 ft</option>
              <option value={5000}>≥ 5,000 ft</option>
              <option value={8000}>≥ 8,000 ft</option>
              <option value={10000}>≥ 10,000 ft</option>
            </select>
          </label>
          <Toggle
            checked={conusOnly}
            onChange={onConusOnly}
            label="Lower 48 only (CONUS)"
          />
          <Toggle
            checked={publicOnly}
            onChange={onPublicOnly}
            label="Public use only"
          />
          <Toggle
            checked={operationalOnly}
            onChange={onOperationalOnly}
            label="Operational only"
          />
        </div>
      </section>

      {comparePanel}

      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain pr-1">
        {airports.slice(0, 500).map((a) => {
          const active = a.id === selectedId;
          return (
            <li key={`${a.id}-${a.lat}`}>
              <div
                className={`flex w-full items-start gap-1 rounded-xl px-2 py-1.5 text-sm transition ${
                  active
                    ? 'bg-sky-500/20 ring-1 ring-sky-400/40'
                    : 'hover:bg-white/5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(active ? null : a.id)}
                  className="flex min-w-0 flex-1 items-start gap-2 text-left"
                >
                  <span className="mt-0.5 text-sky-400">
                    {a.majorHub ? '★' : '✈'}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-medium text-white">{a.name}</span>
                    <span className="mt-0.5 block text-[11px] text-slate-500">
                      {a.id}
                      {a.iata ? ` · ${a.iata}` : ''}
                      {a.icao ? ` · ${a.icao}` : ''} · {a.city}, {a.state}
                      {a.distanceMi != null
                        ? ` · ${a.distanceMi.toFixed(0)} mi`
                        : ''}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddToCompare(a.id)}
                  className="shrink-0 rounded-lg bg-violet-500/20 px-1.5 py-1 text-[9px] font-semibold uppercase tracking-wide text-violet-200 hover:bg-violet-500/30"
                  title="Add to compare"
                >
                  Cmp
                </button>
              </div>
            </li>
          );
        })}
        {airports.length > 500 && (
          <li className="px-2 py-3 text-center text-[11px] text-slate-500">
            Showing first 500 of {airports.length.toLocaleString()} — refine
            filters to narrow the list.
          </li>
        )}
        {!loading && airports.length === 0 && (
          <li className="px-2 py-8 text-center text-sm text-slate-500">
            No airports match your filters.
          </li>
        )}
      </ul>

      {selected && (
        <section className="max-h-44 shrink-0 overflow-y-auto rounded-2xl border border-sky-500/30 bg-sky-500/10 p-3 text-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-semibold text-white">{selected.name}</h3>
              <p className="text-xs text-sky-200/80">
                {selected.id}
                {selected.iata ? ` · ${selected.iata}` : ''}
                {selected.icao ? ` · ${selected.icao}` : ''} ·{' '}
                {TYPE_LABELS[selected.type] || selected.type}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAddToCompare(selected.id)}
              className="shrink-0 rounded-lg bg-violet-600/40 px-2 py-1 text-[10px] font-semibold text-violet-100 hover:bg-violet-600/60"
            >
              Compare
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {[selected.city, selected.state].filter(Boolean).join(', ')}
            {selected.elevFt != null
              ? ` · elev ${Math.round(selected.elevFt)} ft`
              : ''}
            {selected.longestRunwayFt
              ? ` · rwy ${selected.longestRunwayFt.toLocaleString()} ft`
              : ''}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {selected.private ? 'Private use' : 'Public use'} ·{' '}
            {selected.status || 'status n/a'}
            {selected.military ? ` · ${selected.military}` : ''}
            {selected.iap ? ' · instrument approaches' : ''}
            {selected.scheduled ? ' · scheduled service' : ''}
            {selected.majorHub ? ' · major hub' : ''}
            {selected.distanceMi != null
              ? ` · ${selected.distanceMi.toFixed(1)} mi away`
              : ''}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {links.map((l) => (
              <a
                key={l.href + l.label}
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg bg-black/30 px-2 py-1 text-[10px] font-medium text-sky-300 hover:bg-black/50"
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        </section>
      )}

      <footer className="shrink-0 text-[9px] leading-relaxed text-slate-600">
        Data: {meta.attribution || 'FAA'} (+ OurAirports enrichment). Refresh
        monthly with <code className="text-slate-500">npm run refresh:airports</code>
        . Not for navigation — verify with FAA charts/NOTAMs.
      </footer>
    </aside>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2">
      <span className="text-xs text-slate-300">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition ${
          checked ? 'bg-sky-500' : 'bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition ${
            checked ? 'translate-x-4' : ''
          }`}
        />
      </button>
    </label>
  );
}
