import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const PRESETS = [
  { label: '1 min', seconds: 60 },
  { label: '5 min', seconds: 300 },
  { label: '10 min', seconds: 600 },
  { label: '15 min', seconds: 900 },
  { label: '25 min', seconds: 1500 },
  { label: '45 min', seconds: 2700 },
];

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [587.33, 880, 1174.66]; // D5, A5, D6 clean harmonic chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.7);
    });
  } catch {
    // Audio playback blocked or unavailable
  }
}

function formatSeconds(totalSec: number): string {
  const safe = Math.max(0, Math.ceil(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(
      2,
      '0'
    )}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TimerTool() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);

  const [initialDurationMs, setInitialDurationMs] = useState(5 * 60 * 1000);
  const [remainingMs, setRemainingMs] = useState(5 * 60 * 1000);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const endTimeRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  const applyCustomDuration = (h: number, m: number, s: number) => {
    const clampedH = Math.max(0, Math.min(99, h));
    const clampedM = Math.max(0, Math.min(59, m));
    const clampedS = Math.max(0, Math.min(59, s));
    setHours(clampedH);
    setMinutes(clampedM);
    setSeconds(clampedS);
    const ms = (clampedH * 3600 + clampedM * 60 + clampedS) * 1000;
    setRunning(false);
    setCompleted(false);
    setInitialDurationMs(ms);
    setRemainingMs(ms);
  };

  const selectPreset = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    applyCustomDuration(h, m, s);
  };

  useEffect(() => {
    if (!running) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    endTimeRef.current = performance.now() + remainingMs;
    const tick = () => {
      const left = endTimeRef.current - performance.now();
      if (left <= 0) {
        setRemainingMs(0);
        setRunning(false);
        setCompleted(true);
        if (soundEnabled) playChime();
        return;
      }
      setRemainingMs(left);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, soundEnabled]);

  const handleToggle = useCallback(() => {
    if (remainingMs <= 0) return;
    setCompleted(false);
    setRunning((prev) => !prev);
  }, [remainingMs]);

  const handleReset = useCallback(() => {
    setRunning(false);
    setCompleted(false);
    setRemainingMs(initialDurationMs);
  }, [initialDurationMs]);

  const progress =
    initialDurationMs > 0 ? Math.max(0, Math.min(1, remainingMs / initialDurationMs)) : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main Countdown Dial */}
      <div className="lg:col-span-7 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-8 flex flex-col items-center justify-center gap-7">
        <div className="relative w-60 h-60 flex items-center justify-center">
          <svg viewBox="0 0 240 240" className="w-full h-full -rotate-90">
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              strokeWidth="6"
              className="stroke-neutral-200 dark:stroke-neutral-800"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="stroke-neutral-950 dark:stroke-white transition-[stroke-dashoffset] duration-100"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-4xl sm:text-5xl font-semibold tabular-nums text-neutral-950 dark:text-white">
              {formatSeconds(remainingMs / 1000)}
            </span>
            <span className="text-xs text-neutral-500 mt-1.5">
              {completed ? 'Session Complete' : running ? 'Counting Down' : 'Ready'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleToggle}
            disabled={remainingMs <= 0}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 disabled:opacity-40 cursor-pointer min-w-[130px] justify-center"
          >
            {running ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>{remainingMs < initialDurationMs && remainingMs > 0 ? 'Resume' : 'Start'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Presets & Custom Configuration */}
      <div className="lg:col-span-5 space-y-6">
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-5">
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Quick Presets
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => selectPreset(p.seconds)}
                  className={`py-2.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    initialDurationMs === p.seconds * 1000
                      ? 'bg-neutral-950 text-white border-neutral-950 dark:bg-white dark:text-neutral-950'
                      : 'border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Custom Duration
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">Hours</label>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={hours}
                  onChange={(e) =>
                    applyCustomDuration(parseInt(e.target.value, 10) || 0, minutes, seconds)
                  }
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">Minutes</label>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={minutes}
                  onChange={(e) =>
                    applyCustomDuration(hours, parseInt(e.target.value, 10) || 0, seconds)
                  }
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900"
                />
              </div>
              <div>
                <label className="block text-[11px] text-neutral-500 mb-1">Seconds</label>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={seconds}
                  onChange={(e) =>
                    applyCustomDuration(hours, minutes, parseInt(e.target.value, 10) || 0)
                  }
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>Audio Chime Enabled</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span>Audio Chime Muted</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={playChime}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Test Sound
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
