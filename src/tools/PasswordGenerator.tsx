import { Check, Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { copyToClipboard } from '../utils/format';

const WORD_LIST = [
  'anchor', 'anvil', 'atlas', 'axiom', 'beacon', 'binary', 'cobalt', 'cipher',
  'compass', 'conduit', 'copper', 'crater', 'delta', 'diode', 'dynamo', 'echo',
  'ember', 'epoch', 'equinox', 'facet', 'falcon', 'fiber', 'flint', 'forge',
  'fossil', 'foundry', 'prism', 'granite', 'harbor', 'helium', 'horizon', 'index',
  'indigo', 'ingot', 'iron', 'ivory', 'kestrel', 'kinetic', 'lantern', 'lattice',
  'ledge', 'lithium', 'lumen', 'magnet', 'marble', 'matrix', 'meridian', 'metric',
  'monolith', 'nebula', 'nickel', 'nimbus', 'north', 'obsidian', 'octave', 'onyx',
  'orbit', 'oxide', 'paradox', 'pendulum', 'photon', 'pioneer', 'pivot', 'plasma',
  'quartz', 'quasar', 'radar', 'radium', 'ridge', 'ripple', 'rivet', 'rotor',
  'sable', 'sector', 'sensor', 'signal', 'silica', 'slate', 'solstice', 'sonar',
  'spark', 'spectrum', 'spire', 'static', 'strata', 'summit', 'tangent', 'tensor',
  'timber', 'titanium', 'torque', 'transit', 'truss', 'turbine', 'vector', 'velvet',
  'vertex', 'vessel', 'vortex', 'xenon', 'zenith', 'zircon',
];

function secureRandomInt(max: number): number {
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let value = 0;
  do {
    crypto.getRandomValues(array);
    value = array[0];
  } while (value >= limit);
  return value % max;
}

export function PasswordGenerator() {
  const [mode, setMode] = useState<'random' | 'passphrase'>('random');
  const [length, setLength] = useState(20);
  const [includeUpper, setIncludeUpper] = useState(true);
  const [includeLower, setIncludeLower] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);

  const [wordCount, setWordCount] = useState(5);
  const [separator, setSeparator] = useState('-');
  const [capitalizeWords, setCapitalizeWords] = useState(true);
  const [appendNumber, setAppendNumber] = useState(true);

  const [batchCount, setBatchCount] = useState(1);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const charset = useMemo(() => {
    let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let lower = 'abcdefghijklmnopqrstuvwxyz';
    let numbers = '0123456789';
    const symbols = '!@#$%^&*()-_=+[]{}|;:,.<>?';

    if (excludeAmbiguous) {
      upper = upper.replace(/[IO]/g, '');
      lower = lower.replace(/[l]/g, '');
      numbers = numbers.replace(/[01]/g, '');
    }

    let pool = '';
    const groups: string[] = [];
    if (includeUpper) {
      pool += upper;
      groups.push(upper);
    }
    if (includeLower) {
      pool += lower;
      groups.push(lower);
    }
    if (includeNumbers) {
      pool += numbers;
      groups.push(numbers);
    }
    if (includeSymbols) {
      pool += symbols;
      groups.push(symbols);
    }
    return { pool, groups };
  }, [includeUpper, includeLower, includeNumbers, includeSymbols, excludeAmbiguous]);

  const generateOne = useCallback((): string => {
    if (mode === 'passphrase') {
      const words: string[] = [];
      for (let i = 0; i < wordCount; i++) {
        const w = WORD_LIST[secureRandomInt(WORD_LIST.length)];
        words.push(capitalizeWords ? w.charAt(0).toUpperCase() + w.slice(1) : w);
      }
      let result = words.join(separator);
      if (appendNumber) {
        result += `${separator}${secureRandomInt(90) + 10}`;
      }
      return result;
    }

    if (!charset.pool) return '';
    const chars: string[] = [];
    // Ensure at least one character from each enabled group when length permits
    charset.groups.forEach((grp) => {
      if (chars.length < length) {
        chars.push(grp[secureRandomInt(grp.length)]);
      }
    });
    while (chars.length < length) {
      chars.push(charset.pool[secureRandomInt(charset.pool.length)]);
    }
    // Fisher-Yates shuffle with Web Crypto
    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureRandomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }, [mode, wordCount, separator, capitalizeWords, appendNumber, charset, length]);

  const regenerate = useCallback(() => {
    const list: string[] = [];
    for (let i = 0; i < batchCount; i++) {
      list.push(generateOne());
    }
    setPasswords(list);
    setCopiedIndex(null);
  }, [batchCount, generateOne]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const entropyBits = useMemo(() => {
    if (mode === 'passphrase') {
      const base = wordCount * Math.log2(WORD_LIST.length);
      return Math.round(base + (appendNumber ? Math.log2(90) : 0));
    }
    if (!charset.pool.length) return 0;
    return Math.round(length * Math.log2(charset.pool.length));
  }, [mode, wordCount, appendNumber, charset.pool.length, length]);

  const strengthInfo = useMemo(() => {
    if (entropyBits === 0) return { label: 'Invalid (Select Character Set)', pct: 0 };
    if (entropyBits < 45) return { label: 'Weak', pct: 25 };
    if (entropyBits < 65) return { label: 'Moderate', pct: 55 };
    if (entropyBits < 90) return { label: 'Strong', pct: 80 };
    return { label: 'Very Strong', pct: 100 };
  }, [entropyBits]);

  const handleCopy = async (val: string, idx: number) => {
    if (!val) return;
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1600);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Password generation mode"
          className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'random'}
            onClick={() => setMode('random')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'random'
                ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            Random Characters
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'passphrase'}
            onClick={() => setMode('passphrase')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'passphrase'
                ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            Memorable Passphrase
          </button>
        </div>

        <button
          type="button"
          onClick={regenerate}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer min-h-[40px]"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Regenerate</span>
        </button>
      </div>

      {/* Primary Output Display */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] overflow-hidden">
        <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {passwords.map((pwd, idx) => (
            <div
              key={`${idx}-${pwd}`}
              className="flex items-center justify-between gap-4 px-5 py-4"
            >
              <code className="font-mono text-base sm:text-lg font-medium text-neutral-950 dark:text-white break-all select-all">
                {pwd || 'Select at least one character type'}
              </code>
              <button
                type="button"
                onClick={() => handleCopy(pwd, idx)}
                disabled={!pwd}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-40 shrink-0 cursor-pointer"
              >
                {copiedIndex === idx ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Strength & Entropy Bar */}
        <div className="px-5 py-3.5 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0D0D0D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Strength: <strong className="font-semibold">{strengthInfo.label}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{entropyBits} bits of entropy</span>
          </div>
          <div className="w-full sm:w-48 h-1.5 rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
            <div
              className="h-full bg-neutral-950 dark:bg-white transition-all duration-200"
              style={{ width: `${strengthInfo.pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Configuration Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-5">
          {mode === 'random' ? (
            <>
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="pwd-length" className="font-medium text-neutral-900 dark:text-neutral-100">
                    Password Length
                  </label>
                  <span className="font-mono text-sm font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {length} chars
                  </span>
                </div>
                <input
                  id="pwd-length"
                  type="range"
                  min={6}
                  max={64}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  { label: 'Uppercase (A–Z)', checked: includeUpper, set: setIncludeUpper },
                  { label: 'Lowercase (a–z)', checked: includeLower, set: setIncludeLower },
                  { label: 'Numbers (0–9)', checked: includeNumbers, set: setIncludeNumbers },
                  { label: 'Symbols (!@#$%)', checked: includeSymbols, set: setIncludeSymbols },
                  {
                    label: 'Exclude Ambiguous (0O1lI)',
                    checked: excludeAmbiguous,
                    set: setExcludeAmbiguous,
                  },
                ].map((opt) => (
                  <label
                    key={opt.label}
                    className="flex items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={opt.checked}
                      onChange={(e) => opt.set(e.target.checked)}
                      className="w-4 h-4 rounded accent-neutral-950 dark:accent-white"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <label htmlFor="word-count" className="font-medium text-neutral-900 dark:text-neutral-100">
                    Word Count
                  </label>
                  <span className="font-mono text-sm font-semibold tabular-nums text-neutral-950 dark:text-white">
                    {wordCount} words
                  </span>
                </div>
                <input
                  id="word-count"
                  type="range"
                  min={3}
                  max={10}
                  value={wordCount}
                  onChange={(e) => setWordCount(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
                  <span>Separator</span>
                  <select
                    value={separator}
                    onChange={(e) => setSeparator(e.target.value)}
                    className="px-2.5 py-1.5 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm font-mono"
                  >
                    <option value="-">Hyphen (-)</option>
                    <option value="_">Underscore (_)</option>
                    <option value=".">Period (.)</option>
                    <option value=" ">Space ( )</option>
                  </select>
                </label>

                <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={capitalizeWords}
                    onChange={(e) => setCapitalizeWords(e.target.checked)}
                    className="w-4 h-4 accent-neutral-950 dark:accent-white"
                  />
                  <span>Capitalize Words</span>
                </label>

                <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={appendNumber}
                    onChange={(e) => setAppendNumber(e.target.checked)}
                    className="w-4 h-4 accent-neutral-950 dark:accent-white"
                  />
                  <span>Append 2-digit number</span>
                </label>
              </div>
            </>
          )}
        </div>

        <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <label htmlFor="batch-slider" className="font-medium text-neutral-900 dark:text-neutral-100">
                Batch Generation Count
              </label>
              <span className="font-mono text-sm font-semibold tabular-nums text-neutral-950 dark:text-white">
                {batchCount}
              </span>
            </div>
            <input
              id="batch-slider"
              type="range"
              min={1}
              max={8}
              value={batchCount}
              onChange={(e) => setBatchCount(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
          </div>

          <div className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed pt-3 border-t border-neutral-100 dark:border-neutral-800">
            Generated using your browser&apos;s cryptographic random number generator (<code className="font-mono">crypto.getRandomValues</code>) with rejection sampling to eliminate modulo bias. Zero credentials leave memory.
          </div>
        </div>
      </div>
    </div>
  );
}
