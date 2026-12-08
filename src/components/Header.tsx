import { Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { ToolCategory } from '../types/tools';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  activeCategoryFilter: ToolCategory | 'all';
  inWorkspace: boolean;
  onNavigateOverview: (category?: ToolCategory | 'all') => void;
  onOpenCommandPalette: () => void;
}

export function Header({
  activeCategoryFilter,
  inWorkspace,
  onNavigateOverview,
  onOpenCommandPalette,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; category: ToolCategory | 'all' }[] = [
    { label: 'Overview', category: 'all' },
    { label: 'Text', category: 'text' },
    { label: 'Math', category: 'math' },
    { label: 'Media', category: 'media' },
    { label: 'Time', category: 'time' },
  ];

  const handleNavClick = (category: ToolCategory | 'all') => {
    setMobileMenuOpen(false);
    onNavigateOverview(category);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('all')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
        >
          <BrandMark className="w-5 h-5 text-neutral-950 dark:text-white" />
          <span>ORVEX TOOLS</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Tool categories"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = !inWorkspace && activeCategoryFilter === item.category;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => handleNavClick(item.category)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950 dark:focus-visible:outline-white ${
                  isActive
                    ? 'text-neutral-950 dark:text-white font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-neutral-950 dark:bg-white"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-neutral-950 text-white dark:bg-white dark:text-neutral-950 rounded-lg hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Quick Jump</span>
            <kbd className="hidden sm:inline-block font-mono text-[11px] opacity-70 ml-1">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-950 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0A0A0A] px-4 py-3">
          <nav aria-label="Mobile tool categories" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = !inWorkspace && activeCategoryFilter === item.category;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => handleNavClick(item.category)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-neutral-950 text-white dark:bg-white dark:text-neutral-950'
                      : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
