import { Download, Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { downloadBlob } from '../utils/format';

interface LapRecord {
  index: number;
  splitMs: number;
  totalMs: number;
}

function formatMs(ms: number): string {
  const safe = Math.max(0, Math.floor(ms));
  const hours = Math.floor(safe / 3_600_000);
  const minutes = Math.floor((safe % 3_600_000) / 60_000);
  const seconds = Math.floor((safe % 60_000) / 1000);
  const centiseconds = Math.floor((safe % 1000) / 10);

  const hh = hours > 0 ? `${String(hours).padStart(2, '0')}:` : '';
  return `${hh}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(
    2,
    '0'
  )}.${String(centiseconds).padStart(2, '0')}`;
}

export function StopwatchTool() {
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [laps, setLaps] = useState<LapRecord[]>([]);

  const startTimestampRef = useRef<number>(0);
  const accumulatedRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    startTimestampRef.current = performance.now();
    const tick = () => {
      const current = accumulatedRef.current + (performance.now() - startTimestampRef.current);
      setElapsedMs(current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [running]);

  const handleStartPause = useCallback(() => {
    if (running) {
      accumulatedRef.current += performance.now() - startTimestampRef.current;
      setElapsedMs(accumulatedRef.current);
      setRunning(false);
    } else {
      setRunning(true);
    }
  }, [running]);

  const handleLap = useCallback(() => {
    const currentTotal = running
      ? accumulatedRef.current + (performance.now() - startTimestampRef.current)
      : elapsedMs;
    if (currentTotal <= 0) return;

    setLaps((prev) => {
      const lastTotal = prev[0]?.totalMs ?? 0;
      const splitMs = Math.max(0, currentTotal - lastTotal);
      return [{ index: prev.length + 1, splitMs, totalMs: currentTotal }, ...prev];
    });
  }, [running, elapsedMs]);

  const handleReset = useCallback(() => {
    setRunning(false);
    accumulatedRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
  }, []);

  // Keyboard shortcuts when stopwatch is focused/mounted (ignore if typing in inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleStartPause();
      } else if (e.key.toLowerCase() === 'l') {
        handleLap();
      } else if (e.key.toLowerCase() === 'r') {
        handleReset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStartPause, handleLap, handleReset]);

  const handleExportCsv = () => {
    if (laps.length === 0) return;
    const rows = ['Lap,Split Time,Total Time'];
    [...laps].reverse().forEach((lap) => {
      rows.push(`${lap.index},${formatMs(lap.splitMs)},${formatMs(lap.totalMs)}`);
    });
    downloadBlob(
      new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' }),
      'orvex-stopwatch-laps.csv'
    );
  };

  let fastestIdx = -1;
  let slowestIdx = -1;
  if (laps.length >= 2) {
    let minSplit = Infinity;
    let maxSplit = -Infinity;
    for (const lap of laps) {
      if (lap.splitMs < minSplit) {
        minSplit = lap.splitMs;
        fastestIdx = lap.index;
      }
      if (lap.splitMs > maxSplit) {
        maxSplit = lap.splitMs;
        slowestIdx = lap.index;
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Main Chronometer Panel */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] px-6 py-12 flex flex-col items-center justify-center gap-8">
        <div
          aria-live="off"
          className="font-mono text-5xl sm:text-7xl font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white select-none"
        >
          {formatMs(elapsedMs)}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleStartPause}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors min-w-[130px] justify-center cursor-pointer"
          >
            {running ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>{elapsedMs > 0 ? 'Resume' : 'Start'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleLap}
            disabled={elapsedMs <= 0}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Flag className="w-4 h-4" />
            <span>Lap</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={elapsedMs <= 0 && laps.length === 0}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        <div className="text-xs text-neutral-500">
          Shortcuts: <kbd className="font-mono">Space</kbd> Start/Pause ·{' '}
          <kbd className="font-mono">L</kbd> Lap · <kbd className="font-mono">R</kbd> Reset
        </div>
      </div>

      {/* Lap Split Table */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E0E0E]">
          <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            Lap Splits ({laps.length})
          </span>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={laps.length === 0}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        {laps.length === 0 ? (
          <div className="px-5 py-10 text-center text-xs text-neutral-500">
            Start the chronometer and press Lap to record split intervals.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500">
                  <th className="text-left font-medium px-5 py-2.5">Lap</th>
                  <th className="text-left font-medium px-5 py-2.5">Marker</th>
                  <th className="text-right font-medium px-5 py-2.5">Split Time</th>
                  <th className="text-right font-medium px-5 py-2.5">Total Elapsed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {laps.map((lap) => {
                  const isFastest = lap.index === fastestIdx;
                  const isSlowest = lap.index === slowestIdx;
                  return (
                    <tr
                      key={lap.index}
                      className={
                        isFastest
                          ? 'bg-neutral-50 dark:bg-neutral-900/70 font-semibold'
                          : ''
                      }
                    >
                      <td className="px-5 py-3 font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                        #{String(lap.index).padStart(2, '0')}
                      </td>
                      <td className="px-5 py-3 text-xs text-neutral-500">
                        {isFastest ? 'Fastest' : isSlowest ? 'Slowest' : '—'}
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-neutral-950 dark:text-white">
                        {formatMs(lap.splitMs)}
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                        {formatMs(lap.totalMs)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
