import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { AgeCalculator } from '../tools/AgeCalculator';
import { ImageCompressor } from '../tools/ImageCompressor';
import { ImageResizer } from '../tools/ImageResizer';
import { PasswordGenerator } from '../tools/PasswordGenerator';
import { PercentageCalculator } from '../tools/PercentageCalculator';
import { QrCodeGenerator } from '../tools/QrCodeGenerator';
import { StopwatchTool } from '../tools/StopwatchTool';
import { TextConverter } from '../tools/TextConverter';
import { TimerTool } from '../tools/TimerTool';
import { UnitConverter } from '../tools/UnitConverter';
import { WordCounter } from '../tools/WordCounter';
import {
  CATEGORY_LABELS,
  TOOL_BY_ID,
  ToolCategory,
  ToolId,
  TOOLS_REGISTRY,
} from '../types/tools';

interface ToolWorkspaceProps {
  activeToolId: ToolId;
  theme: 'light' | 'dark';
  onSelectTool: (id: ToolId) => void;
  onNavigateOverview: () => void;
  onToggleTheme: () => void;
}

const CATEGORIES_ORDER: ToolCategory[] = ['text', 'math', 'media', 'time'];

function renderTool(id: ToolId) {
  switch (id) {
    case 'word-counter':
      return <WordCounter />;
    case 'text-converter':
      return <TextConverter />;
    case 'password-generator':
      return <PasswordGenerator />;
    case 'percentage-calculator':
      return <PercentageCalculator />;
    case 'unit-converter':
      return <UnitConverter />;
    case 'qr-generator':
      return <QrCodeGenerator />;
    case 'image-resizer':
      return <ImageResizer />;
    case 'image-compressor':
      return <ImageCompressor />;
    case 'age-calculator':
      return <AgeCalculator />;
    case 'stopwatch':
      return <StopwatchTool />;
    case 'timer':
      return <TimerTool />;
  }
}

export function ToolWorkspace({
  activeToolId,
  theme,
  onSelectTool,
  onNavigateOverview,
  onToggleTheme,
}: ToolWorkspaceProps) {
  const tool = TOOL_BY_ID[activeToolId];

  return (
    <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Desktop Sidebar Rail */}
        <aside
          aria-label="Utilities navigation"
          className="hidden lg:flex flex-col w-64 shrink-0 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-[#111111] overflow-hidden sticky top-24"
        >
          <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onNavigateOverview}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All Utilities</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-1.5 rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className="p-3 space-y-5 max-h-[calc(100vh-12rem)] overflow-y-auto">
            {CATEGORIES_ORDER.map((cat) => {
              const catTools = TOOLS_REGISTRY.filter((t) => t.category === cat);
              return (
                <div key={cat} className="space-y-1">
                  <div className="px-2.5 py-1 text-[11px] font-semibold text-neutral-400 dark:text-neutral-500">
                    {CATEGORY_LABELS[cat]}
                  </div>
                  {catTools.map((t) => {
                    const isActive = t.id === activeToolId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onSelectTool(t.id)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                            : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums text-[11px] ${
                            isActive ? 'opacity-75' : 'text-neutral-400'
                          }`}
                        >
                          {t.index}
                        </span>
                        <span className="truncate">{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Mobile Tool Selector Bar */}
        <div className="w-full lg:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={onNavigateOverview}
            aria-label="Back to all tools"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <select
            value={activeToolId}
            onChange={(e) => onSelectTool(e.target.value as ToolId)}
            aria-label="Select active utility"
            className="flex-1 h-10 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] text-sm font-medium text-neutral-950 dark:text-white"
          >
            {TOOLS_REGISTRY.map((t) => (
              <option key={t.id} value={t.id}>
                {t.index}. {t.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#111111] shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>

        {/* Main Tool Viewport */}
        <section className="flex-1 min-w-0 w-full">
          <motion.div
            key={activeToolId}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {/* Workspace Header */}
            <div className="pb-6 border-b border-neutral-200 dark:border-neutral-800 space-y-2">
              <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                <button
                  type="button"
                  onClick={onNavigateOverview}
                  className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
                >
                  ORVEX Tools
                </button>
                <span aria-hidden="true">/</span>
                <span>{tool.categoryLabel}</span>
                <span aria-hidden="true">/</span>
                <span className="text-neutral-950 dark:text-white font-medium">
                  {tool.name}
                </span>
              </div>

              <h1
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white"
                style={{ textWrap: 'balance' }}
              >
                {tool.index}. {tool.name}
              </h1>

              <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-2xl">
                {tool.description}
              </p>
            </div>

            {/* Active Tool Interface */}
            {renderTool(activeToolId)}
          </motion.div>
        </section>
      </div>
    </main>
  );
}
