import {
  ArrowUpRight,
  Calendar,
  CaseSensitive,
  Clock,
  FileText,
  ImageDown,
  KeyRound,
  Moon,
  Percent,
  QrCode,
  Ruler,
  Scaling,
  Search,
  Sun,
  Timer,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { CATEGORY_LABELS, ToolCategory, ToolId, TOOLS_REGISTRY } from '../types/tools';

interface OverviewPageProps {
  activeCategory: ToolCategory | 'all';
  theme: 'light' | 'dark';
  onChangeCategory: (category: ToolCategory | 'all') => void;
  onSelectTool: (id: ToolId) => void;
  onToggleTheme: () => void;
}

const TOOL_ICONS: Record<ToolId, typeof FileText> = {
  'word-counter': FileText,
  'text-converter': CaseSensitive,
  'password-generator': KeyRound,
  'percentage-calculator': Percent,
  'unit-converter': Ruler,
  'qr-generator': QrCode,
  'image-resizer': Scaling,
  'image-compressor': ImageDown,
  'age-calculator': Calendar,
  stopwatch: Clock,
  timer: Timer,
};

export function OverviewPage({
  activeCategory,
  theme,
  onChangeCategory,
  onSelectTool,
  onToggleTheme,
}: OverviewPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [heroImageError, setHeroImageError] = useState(false);

  const visibleTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS_REGISTRY.filter((tool) => {
      const categoryMatch = activeCategory === 'all' || tool.category === activeCategory;
      if (!categoryMatch) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const filterTabs: { id: ToolCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'All 11 Tools' },
    { id: 'text', label: CATEGORY_LABELS.text },
    { id: 'math', label: CATEGORY_LABELS.math },
    { id: 'media', label: CATEGORY_LABELS.media },
    { id: 'time', label: CATEGORY_LABELS.time },
  ];

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  <span className="font-semibold text-neutral-950 dark:text-white">
                    ORVEX Group
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Build. Create. Innovate.</span>
                  <span aria-hidden="true">·</span>
                  <span>Browser-Native Software Suite</span>
                </div>

                <h1
                  className="font-display font-bold tracking-tight text-neutral-950 dark:text-white leading-[1.06] max-w-2xl"
                  style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)', textWrap: 'balance' }}
                >
                  Precision tools engineered for everyday technical work.
                </h1>

                <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 max-w-xl leading-relaxed">
                  Eleven fast, distraction-free utilities for text analysis, cryptography, unit math, image processing, QR encoding, and millisecond timing. Every byte stays inside your browser.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('tool-directory');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors duration-150 cursor-pointer min-h-[44px]"
                >
                  <span>Browse All 11 Tools</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectTool('image-compressor')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors duration-150 cursor-pointer min-h-[44px]"
                >
                  <span>Open Image Compressor</span>
                </button>
              </div>
            </div>

            {/* Right Visual Monolith Column */}
            <div className="lg:col-span-5 flex">
              <div className="relative w-full min-h-[260px] lg:h-full rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
                {!heroImageError ? (
                  <img
                    src="/src/assets/images/hero_orvex_monolith_1796493248938.jpg"
                    alt="Monochrome anodized aluminum and ceramic precision modular blocks representing ORVEX Tools"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-neutral-100 to-neutral-200 dark:from-neutral-900 dark:to-neutral-950">
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="w-10 h-10 bg-neutral-950 dark:bg-white" />
                      <div className="w-10 h-10 border-2 border-neutral-950 dark:border-white" />
                      <div className="w-10 h-10 border-2 border-neutral-950 dark:border-white" />
                      <div className="w-10 h-10 bg-neutral-950 dark:bg-white" />
                    </div>
                    <span className="font-display text-sm font-semibold tracking-tight text-neutral-700 dark:text-neutral-300">
                      ORVEX TOOLS
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 3-Column Architectural Proof Strip */}
          <div className="mt-12 pt-8 border-t border-neutral-200 dark:border-neutral-800 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                01. Local Browser Processing
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Canvas image scaling, compression, and cryptographic randomness execute directly on your device without server round-trips.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                02. Zero Accounts or Friction
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Launch any utility immediately with keyboard navigation, crisp light or dark monochrome contrast, and instant exports.
              </p>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                03. Deterministic Precision
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Tabular numeric layouts, high-resolution SVG and PNG outputs, and drift-free performance timing built for daily engineering work.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tool Directory Section */}
      <section id="tool-directory" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Directory Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-neutral-200 dark:border-neutral-800">
          {/* Interactive Category Segmented Control */}
          <div
            role="tablist"
            aria-label="Filter tools by category"
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
          >
            {filterTabs.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeCategory(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-neutral-950 text-neutral-950 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search & Theme Switch */}
          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter utilities..."
                aria-label="Filter utilities"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] text-neutral-950 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-neutral-950 dark:focus:border-white transition-colors min-h-[40px]"
              />
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 11-Tool Directory Grid */}
        {visibleTools.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-neutral-300 dark:border-neutral-800 rounded-xl mt-8">
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              No utilities found matching &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onChangeCategory('all');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleTools.map((tool, index) => {
              const Icon = TOOL_ICONS[tool.id];
              return (
                <motion.button
                  key={tool.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, delay: Math.min(index * 0.025, 0.2) }}
                  onClick={() => onSelectTool(tool.id)}
                  className="group text-left p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] hover:border-neutral-950 dark:hover:border-white transition-colors duration-150 flex flex-col justify-between gap-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                        <span className="font-mono tabular-nums font-medium text-neutral-950 dark:text-white">
                          {tool.index}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{tool.categoryLabel}</span>
                      </div>
                      <Icon
                        className="w-4 h-4 text-neutral-500 group-hover:text-neutral-950 dark:group-hover:text-white transition-colors"
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="font-display text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
                      {tool.name}
                    </h3>

                    <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {tool.tagline}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800/80 text-xs font-semibold text-neutral-950 dark:text-white">
                    <span>Launch Utility</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
