import { Check, Copy, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { copyToClipboard } from '../utils/format';

interface HistoryEntry {
  id: number;
  label: string;
  result: string;
}

function fmt(num: number): string {
  if (!Number.isFinite(num)) return '—';
  const rounded = Math.round(num * 1_000_000) / 1_000_000;
  return rounded.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

export function PercentageCalculator() {
  // Mode 1: What is X% of Y?
  const [m1Pct, setM1Pct] = useState('15');
  const [m1Val, setM1Val] = useState('240');

  // Mode 2: X is what % of Y?
  const [m2Part, setM2Part] = useState('45');
  const [m2Total, setM2Total] = useState('180');

  // Mode 3: % change from X to Y
  const [m3From, setM3From] = useState('120');
  const [m3To, setM3To] = useState('156');

  // Mode 4: Add or Subtract X% to/from Y
  const [m4Base, setM4Base] = useState('500');
  const [m4Pct, setM4Pct] = useState('20');
  const [m4Op, setM4Op] = useState<'add' | 'sub'>('sub');

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const r1 = useMemo(() => {
    const p = parseFloat(m1Pct);
    const v = parseFloat(m1Val);
    return Number.isFinite(p) && Number.isFinite(v) ? (p / 100) * v : NaN;
  }, [m1Pct, m1Val]);

  const r2 = useMemo(() => {
    const part = parseFloat(m2Part);
    const total = parseFloat(m2Total);
    return Number.isFinite(part) && Number.isFinite(total) && total !== 0
      ? (part / total) * 100
      : NaN;
  }, [m2Part, m2Total]);

  const r3 = useMemo(() => {
    const from = parseFloat(m3From);
    const to = parseFloat(m3To);
    if (!Number.isFinite(from) || !Number.isFinite(to) || from === 0) {
      return { pct: NaN, diff: NaN };
    }
    const diff = to - from;
    return { pct: (diff / Math.abs(from)) * 100, diff };
  }, [m3From, m3To]);

  const r4 = useMemo(() => {
    const base = parseFloat(m4Base);
    const pct = parseFloat(m4Pct);
    if (!Number.isFinite(base) || !Number.isFinite(pct)) return { final: NaN, delta: NaN };
    const delta = base * (pct / 100);
    return {
      final: m4Op === 'add' ? base + delta : base - delta,
      delta,
    };
  }, [m4Base, m4Pct, m4Op]);

  const copyAndLog = async (key: string, label: string, result: string) => {
    if (result === '—') return;
    const ok = await copyToClipboard(result);
    if (ok) {
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1500);
    }
    setHistory((prev) => [{ id: Date.now(), label, result }, ...prev].slice(0, 10));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: What is X% of Y? */}
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              01. Percentage of a Number
            </h3>
            <span className="text-xs text-neutral-500">X% of Y</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-neutral-600 dark:text-neutral-400">What is</span>
            <input
              type="number"
              step="any"
              value={m1Pct}
              onChange={(e) => setM1Pct(e.target.value)}
              aria-label="Percentage X"
              className="w-24 px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
            <span className="text-neutral-600 dark:text-neutral-400">% of</span>
            <input
              type="number"
              step="any"
              value={m1Val}
              onChange={(e) => setM1Val(e.target.value)}
              aria-label="Base value Y"
              className="w-32 px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <div>
              <div className="text-xs text-neutral-500">Result</div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                {fmt(r1)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyAndLog('m1', `${m1Pct}% of ${m1Val}`, fmt(r1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {copiedId === 'm1' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'm1' ? 'Copied' : 'Copy & Save'}</span>
            </button>
          </div>
        </div>

        {/* Card 2: X is what % of Y? */}
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              02. Proportion Ratio
            </h3>
            <span className="text-xs text-neutral-500">X / Y as %</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <input
              type="number"
              step="any"
              value={m2Part}
              onChange={(e) => setM2Part(e.target.value)}
              aria-label="Part value X"
              className="w-28 px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
            <span className="text-neutral-600 dark:text-neutral-400">is what % of</span>
            <input
              type="number"
              step="any"
              value={m2Total}
              onChange={(e) => setM2Total(e.target.value)}
              aria-label="Whole value Y"
              className="w-28 px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <div>
              <div className="text-xs text-neutral-500">Result</div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                {Number.isFinite(r2) ? `${fmt(r2)}%` : '—'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => copyAndLog('m2', `${m2Part} / ${m2Total}`, `${fmt(r2)}%`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {copiedId === 'm2' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'm2' ? 'Copied' : 'Copy & Save'}</span>
            </button>
          </div>
        </div>

        {/* Card 3: Percentage Change */}
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              03. Percentage Change
            </h3>
            <span className="text-xs text-neutral-500">Growth / Delta</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-neutral-600 dark:text-neutral-400">From</span>
            <input
              type="number"
              step="any"
              value={m3From}
              onChange={(e) => setM3From(e.target.value)}
              aria-label="Initial value"
              className="w-28 px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
            <span className="text-neutral-600 dark:text-neutral-400">to</span>
            <input
              type="number"
              step="any"
              value={m3To}
              onChange={(e) => setM3To(e.target.value)}
              aria-label="New value"
              className="w-28 px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <div>
              <div className="text-xs text-neutral-500">
                {Number.isFinite(r3.diff)
                  ? `Difference: ${r3.diff >= 0 ? '+' : ''}${fmt(r3.diff)}`
                  : 'Percentage Delta'}
              </div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                {Number.isFinite(r3.pct)
                  ? `${r3.pct >= 0 ? '+' : ''}${fmt(r3.pct)}%`
                  : '—'}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                copyAndLog(
                  'm3',
                  `${m3From} → ${m3To}`,
                  `${r3.pct >= 0 ? '+' : ''}${fmt(r3.pct)}%`
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {copiedId === 'm3' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'm3' ? 'Copied' : 'Copy & Save'}</span>
            </button>
          </div>
        </div>

        {/* Card 4: Markup / Discount */}
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-950 dark:text-white">
              04. Increase / Discount
            </h3>
            <div className="inline-flex rounded-md border border-neutral-200 dark:border-neutral-700 p-0.5 bg-neutral-50 dark:bg-neutral-900">
              <button
                type="button"
                onClick={() => setM4Op('add')}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                  m4Op === 'add'
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                + Add
              </button>
              <button
                type="button"
                onClick={() => setM4Op('sub')}
                className={`px-2.5 py-1 text-xs font-medium rounded-sm cursor-pointer ${
                  m4Op === 'sub'
                    ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                    : 'text-neutral-600 dark:text-neutral-400'
                }`}
              >
                − Subtract
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm">
            <input
              type="number"
              step="any"
              value={m4Base}
              onChange={(e) => setM4Base(e.target.value)}
              aria-label="Base amount"
              className="w-28 px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
            <span className="text-neutral-600 dark:text-neutral-400">
              {m4Op === 'add' ? '+' : '−'}
            </span>
            <input
              type="number"
              step="any"
              value={m4Pct}
              onChange={(e) => setM4Pct(e.target.value)}
              aria-label="Adjustment percentage"
              className="w-24 px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
            />
            <span className="text-neutral-600 dark:text-neutral-400">%</span>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <div>
              <div className="text-xs text-neutral-500">
                Adjustment: {m4Op === 'add' ? '+' : '−'}
                {fmt(r4.delta)}
              </div>
              <div className="font-mono text-2xl font-semibold tabular-nums text-neutral-950 dark:text-white">
                {fmt(r4.final)}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                copyAndLog(
                  'm4',
                  `${m4Base} ${m4Op === 'add' ? '+' : '−'} ${m4Pct}%`,
                  fmt(r4.final)
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              {copiedId === 'm4' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'm4' ? 'Copied' : 'Copy & Save'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Calculation Log */}
      {history.length > 0 && (
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Saved Calculations
            </h3>
            <button
              type="button"
              onClick={() => setHistory([])}
              className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Log</span>
            </button>
          </div>
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-sm">
            {history.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2">
                <span className="text-neutral-600 dark:text-neutral-400">{item.label}</span>
                <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                  {item.result}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
