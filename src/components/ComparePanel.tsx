import { airportDetailLinks, TYPE_LABELS, type Airport } from '../types';

type Props = {
  a: Airport | null;
  b: Airport | null;
  onClear: () => void;
  onSwap: () => void;
};

export default function ComparePanel({ a, b, onClear, onSwap }: Props) {
  if (!a && !b) return null;

  return (
    <section className="shrink-0 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-[10px] font-semibold uppercase tracking-wider text-violet-200">
          Compare airports
        </h3>
        <div className="flex gap-2">
          {a && b && (
            <button
              type="button"
              onClick={onSwap}
              className="text-[10px] text-slate-400 underline hover:text-white"
            >
              Swap
            </button>
          )}
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] text-slate-400 underline hover:text-white"
          >
            Clear
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <CompareCol airport={a} slot="A" />
        <CompareCol airport={b} slot="B" />
      </div>
      {a && b && (
        <div className="mt-2 space-y-1 border-t border-white/10 pt-2 text-[10px] text-slate-400">
          <DiffRow
            label="Elevation"
            left={fmtElev(a.elevFt)}
            right={fmtElev(b.elevFt)}
          />
          <DiffRow
            label="Longest rwy"
            left={fmtRwy(a.longestRunwayFt)}
            right={fmtRwy(b.longestRunwayFt)}
          />
          <DiffRow
            label="Public"
            left={a.private ? 'No' : 'Yes'}
            right={b.private ? 'No' : 'Yes'}
          />
          <DiffRow
            label="IAP"
            left={a.iap ? 'Yes' : 'No'}
            right={b.iap ? 'Yes' : 'No'}
          />
          <DiffRow
            label="Scheduled"
            left={a.scheduled ? 'Yes' : 'No'}
            right={b.scheduled ? 'Yes' : 'No'}
          />
          <DiffRow
            label="Major hub"
            left={a.majorHub ? 'Yes' : 'No'}
            right={b.majorHub ? 'Yes' : 'No'}
          />
        </div>
      )}
      {(!a || !b) && (
        <p className="mt-2 text-[10px] text-slate-500">
          Select a second airport with “Compare” to see side-by-side details.
        </p>
      )}
    </section>
  );
}

function CompareCol({
  airport,
  slot,
}: {
  airport: Airport | null;
  slot: string;
}) {
  if (!airport) {
    return (
      <div className="rounded-xl bg-black/30 p-2 text-slate-500">
        <div className="text-[10px] font-bold text-violet-300">Slot {slot}</div>
        <div className="mt-1">— empty —</div>
      </div>
    );
  }
  const links = airportDetailLinks(airport).slice(0, 3);
  return (
    <div className="rounded-xl bg-black/30 p-2">
      <div className="text-[10px] font-bold text-violet-300">Slot {slot}</div>
      <div className="mt-0.5 font-semibold text-white leading-snug">
        {airport.name}
      </div>
      <div className="text-[10px] text-slate-400">
        {airport.id}
        {airport.iata ? ` · ${airport.iata}` : ''}
        {airport.icao ? ` · ${airport.icao}` : ''}
      </div>
      <div className="mt-1 text-[10px] text-slate-400">
        {[airport.city, airport.state].filter(Boolean).join(', ')}
      </div>
      <div className="mt-0.5 text-[10px] text-slate-500">
        {TYPE_LABELS[airport.type] || airport.type} · {airport.status}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] text-sky-300 hover:bg-white/15"
          >
            {l.label}
          </a>
        ))}
      </div>
    </div>
  );
}

function DiffRow({
  label,
  left,
  right,
}: {
  label: string;
  left: string;
  right: string;
}) {
  const same = left === right;
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1">
      <span className={`text-right tabular-nums ${same ? '' : 'text-sky-200'}`}>
        {left}
      </span>
      <span className="text-center text-slate-600">{label}</span>
      <span className={`tabular-nums ${same ? '' : 'text-amber-200'}`}>
        {right}
      </span>
    </div>
  );
}

function fmtElev(e: number | null | undefined): string {
  if (e == null) return '—';
  return `${Math.round(e)} ft`;
}

function fmtRwy(ft: number | null | undefined): string {
  if (ft == null || ft <= 0) return '—';
  return `${ft.toLocaleString()} ft`;
}
