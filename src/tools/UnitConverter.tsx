import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import { copyToClipboard } from '../utils/format';

interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  // Convert value to base unit, or from base unit
  toBase: (v: number) => number;
  fromBase: (b: number) => number;
}

interface CategoryDef {
  id: string;
  label: string;
  units: UnitDef[];
}

const linear = (id: string, label: string, symbol: string, factor: number): UnitDef => ({
  id,
  label,
  symbol,
  toBase: (v) => v * factor,
  fromBase: (b) => b / factor,
});

const CATEGORIES: CategoryDef[] = [
  {
    id: 'length',
    label: 'Length',
    units: [
      linear('m', 'Meter', 'm', 1),
      linear('km', 'Kilometer', 'km', 1000),
      linear('cm', 'Centimeter', 'cm', 0.01),
      linear('mm', 'Millimeter', 'mm', 0.001),
      linear('um', 'Micrometer', 'µm', 1e-6),
      linear('mi', 'Mile', 'mi', 1609.344),
      linear('yd', 'Yard', 'yd', 0.9144),
      linear('ft', 'Foot', 'ft', 0.3048),
      linear('in', 'Inch', 'in', 0.0254),
      linear('nmi', 'Nautical Mile', 'nmi', 1852),
    ],
  },
  {
    id: 'mass',
    label: 'Mass & Weight',
    units: [
      linear('kg', 'Kilogram', 'kg', 1),
      linear('g', 'Gram', 'g', 0.001),
      linear('mg', 'Milligram', 'mg', 1e-6),
      linear('t', 'Metric Tonne', 't', 1000),
      linear('lb', 'Pound', 'lb', 0.45359237),
      linear('oz', 'Ounce', 'oz', 0.028349523125),
      linear('st', 'Stone', 'st', 6.35029318),
    ],
  },
  {
    id: 'temperature',
    label: 'Temperature',
    units: [
      {
        id: 'c',
        label: 'Celsius',
        symbol: '°C',
        toBase: (v) => v,
        fromBase: (b) => b,
      },
      {
        id: 'f',
        label: 'Fahrenheit',
        symbol: '°F',
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (b) => (b * 9) / 5 + 32,
      },
      {
        id: 'k',
        label: 'Kelvin',
        symbol: 'K',
        toBase: (v) => v - 273.15,
        fromBase: (b) => b + 273.15,
      },
      {
        id: 'r',
        label: 'Rankine',
        symbol: '°R',
        toBase: (v) => ((v - 491.67) * 5) / 9,
        fromBase: (b) => ((b + 273.15) * 9) / 5,
      },
    ],
  },
  {
    id: 'data',
    label: 'Data Storage',
    units: [
      linear('bit', 'Bit', 'b', 0.125),
      linear('B', 'Byte', 'B', 1),
      linear('KB', 'Kilobyte (10³)', 'KB', 1e3),
      linear('KiB', 'Kibibyte (2¹⁰)', 'KiB', 1024),
      linear('MB', 'Megabyte (10⁶)', 'MB', 1e6),
      linear('MiB', 'Mebibyte (2²⁰)', 'MiB', 1024 ** 2),
      linear('GB', 'Gigabyte (10⁹)', 'GB', 1e9),
      linear('GiB', 'Gibibyte (2³⁰)', 'GiB', 1024 ** 3),
      linear('TB', 'Terabyte (10¹²)', 'TB', 1e12),
      linear('TiB', 'Tebibyte (2⁴⁰)', 'TiB', 1024 ** 4),
    ],
  },
  {
    id: 'speed',
    label: 'Speed',
    units: [
      linear('mps', 'Meters / Second', 'm/s', 1),
      linear('kph', 'Kilometers / Hour', 'km/h', 1 / 3.6),
      linear('mph', 'Miles / Hour', 'mph', 0.44704),
      linear('kn', 'Knot', 'kn', 1852 / 3600),
      linear('fps', 'Feet / Second', 'ft/s', 0.3048),
      linear('mach', 'Mach (Sea Level)', 'Ma', 340.29),
    ],
  },
  {
    id: 'area',
    label: 'Area',
    units: [
      linear('sqm', 'Square Meter', 'm²', 1),
      linear('sqkm', 'Square Kilometer', 'km²', 1e6),
      linear('ha', 'Hectare', 'ha', 1e4),
      linear('acre', 'Acre', 'ac', 4046.8564224),
      linear('sqft', 'Square Foot', 'ft²', 0.09290304),
      linear('sqin', 'Square Inch', 'in²', 0.00064516),
      linear('sqmi', 'Square Mile', 'mi²', 2589988.110336),
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    units: [
      linear('l', 'Liter', 'L', 1),
      linear('ml', 'Milliliter', 'mL', 0.001),
      linear('m3', 'Cubic Meter', 'm³', 1000),
      linear('gal', 'US Gallon', 'gal', 3.785411784),
      linear('qt', 'US Quart', 'qt', 0.946352946),
      linear('pt', 'US Pint', 'pt', 0.473176473),
      linear('floz', 'US Fluid Ounce', 'fl oz', 0.0295735295625),
      linear('cup', 'US Cup', 'cup', 0.2365882365),
    ],
  },
  {
    id: 'time',
    label: 'Time',
    units: [
      linear('ms', 'Millisecond', 'ms', 0.001),
      linear('s', 'Second', 's', 1),
      linear('min', 'Minute', 'min', 60),
      linear('h', 'Hour', 'h', 3600),
      linear('d', 'Day', 'd', 86400),
      linear('wk', 'Week', 'wk', 604800),
      linear('yr', 'Year (365d)', 'yr', 31536000),
    ],
  },
  {
    id: 'pressure',
    label: 'Pressure',
    units: [
      linear('pa', 'Pascal', 'Pa', 1),
      linear('kpa', 'Kilopascal', 'kPa', 1000),
      linear('bar', 'Bar', 'bar', 1e5),
      linear('psi', 'PSI', 'psi', 6894.757293168),
      linear('atm', 'Atmosphere', 'atm', 101325),
      linear('mmhg', 'mmHg (Torr)', 'mmHg', 133.322387415),
    ],
  },
  {
    id: 'energy',
    label: 'Energy',
    units: [
      linear('j', 'Joule', 'J', 1),
      linear('kj', 'Kilojoule', 'kJ', 1000),
      linear('cal', 'Calorie (th)', 'cal', 4.184),
      linear('kcal', 'Kilocalorie', 'kcal', 4184),
      linear('wh', 'Watt-Hour', 'Wh', 3600),
      linear('kwh', 'Kilowatt-Hour', 'kWh', 3.6e6),
      linear('btu', 'BTU', 'BTU', 1055.05585262),
    ],
  },
];

function formatUnitValue(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e10 || abs < 1e-6) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(n.toPrecision(8)).toString();
}

export function UnitConverter() {
  const [catId, setCatId] = useState('length');
  const [fromId, setFromId] = useState('km');
  const [toId, setToId] = useState('mi');
  const [rawValue, setRawValue] = useState('10');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const category = useMemo(
    () => CATEGORIES.find((c) => c.id === catId) ?? CATEGORIES[0],
    [catId]
  );

  const fromUnit =
    category.units.find((u) => u.id === fromId) ?? category.units[0];
  const toUnit =
    category.units.find((u) => u.id === toId) ?? category.units[1] ?? category.units[0];

  const handleSelectCategory = (nextCatId: string) => {
    const nextCat = CATEGORIES.find((c) => c.id === nextCatId) ?? CATEGORIES[0];
    setCatId(nextCat.id);
    setFromId(nextCat.units[0].id);
    setToId((nextCat.units[1] ?? nextCat.units[0]).id);
  };

  const numericInput = parseFloat(rawValue);
  const baseValue = Number.isFinite(numericInput) ? fromUnit.toBase(numericInput) : NaN;
  const convertedValue = Number.isFinite(baseValue) ? toUnit.fromBase(baseValue) : NaN;

  const handleSwap = () => {
    setFromId(toUnit.id);
    setToId(fromUnit.id);
  };

  const handleCopy = async (key: string, val: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1400);
    }
  };

  return (
    <div className="space-y-6">
      {/* Category Selector */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
        {CATEGORIES.map((cat) => {
          const active = cat.id === catId;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelectCategory(cat.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Main Bidirectional Converter */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] p-5 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          {/* From */}
          <div className="space-y-2">
            <label htmlFor="unit-from-val" className="block text-xs font-medium text-neutral-500 dark:text-neutral-400">
              From
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="unit-from-val"
                type="number"
                step="any"
                value={rawValue}
                onChange={(e) => setRawValue(e.target.value)}
                className="w-full sm:w-44 px-3.5 py-2.5 font-mono text-base font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
              />
              <select
                value={fromUnit.id}
                onChange={(e) => setFromId(e.target.value)}
                aria-label="From unit"
                className="flex-1 px-3 py-2.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
              >
                {category.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Swap */}
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap units"
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer self-center md:self-end"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          {/* To */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-neutral-500 dark:text-neutral-400">
              <span>To</span>
              <button
                type="button"
                onClick={() => handleCopy('main', formatUnitValue(convertedValue))}
                className="inline-flex items-center gap-1 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
              >
                {copiedKey === 'main' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedKey === 'main' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="w-full sm:w-44 px-3.5 py-2.5 font-mono text-base font-semibold tabular-nums rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-[#0D0D0D] text-neutral-950 dark:text-white truncate">
                {formatUnitValue(convertedValue)}
              </div>
              <select
                value={toUnit.id}
                onChange={(e) => setToId(e.target.value)}
                aria-label="To unit"
                className="flex-1 px-3 py-2.5 text-sm rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-950 dark:text-white focus:outline-none focus:border-neutral-950 dark:focus:border-white"
              >
                {category.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Full Category Comparison Table */}
      <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#0E0E0E] flex items-center justify-between">
          <h3 className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
            All {category.label} Equivalents
          </h3>
          <span className="text-xs text-neutral-500">Click row to copy</span>
        </div>
        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {category.units.map((u) => {
            const val = Number.isFinite(baseValue) ? formatUnitValue(u.fromBase(baseValue)) : '—';
            const isSelected = u.id === fromUnit.id || u.id === toUnit.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => handleCopy(u.id, val)}
                className={`w-full flex items-center justify-between px-5 py-3 text-sm text-left hover:bg-neutral-50 dark:hover:bg-neutral-900/70 transition-colors cursor-pointer ${
                  isSelected ? 'bg-neutral-50/70 dark:bg-neutral-900/40' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="font-medium text-neutral-900 dark:text-neutral-100">
                    {u.label}
                  </span>
                  <span className="font-mono text-xs text-neutral-500">{u.symbol}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-medium tabular-nums text-neutral-950 dark:text-white">
                    {val}
                  </span>
                  <span className="text-xs text-neutral-400 w-12 text-right">
                    {copiedKey === u.id ? 'Copied' : ''}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
