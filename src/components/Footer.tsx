import { ToolCategory } from '../types/tools';
import { BrandMark } from './BrandMark';

interface FooterProps {
  onNavigateOverview: (category?: ToolCategory | 'all') => void;
}

export function Footer({ onNavigateOverview }: FooterProps) {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0A0A0A]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 font-display text-sm font-bold tracking-tight text-neutral-950 dark:text-white">
            <BrandMark className="w-4 h-4" />
            <span>ORVEX TOOLS</span>
            <span className="text-neutral-400 font-normal" aria-hidden="true">
              ·
            </span>
            <span className="font-sans font-normal text-neutral-600 dark:text-neutral-400">
              Build. Create. Innovate.
            </span>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            © {new Date().getFullYear()} ORVEX Group. Independent software suite running locally in your browser with zero server uploads.
          </p>
        </div>

        <nav aria-label="Footer categories" className="flex flex-wrap items-center gap-6 text-xs font-medium text-neutral-600 dark:text-neutral-400">
          <button
            type="button"
            onClick={() => onNavigateOverview('all')}
            className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            All Utilities
          </button>
          <button
            type="button"
            onClick={() => onNavigateOverview('text')}
            className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            Text &amp; Security
          </button>
          <button
            type="button"
            onClick={() => onNavigateOverview('math')}
            className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            Math &amp; Units
          </button>
          <button
            type="button"
            onClick={() => onNavigateOverview('media')}
            className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            Image &amp; QR
          </button>
          <button
            type="button"
            onClick={() => onNavigateOverview('time')}
            className="hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            Time &amp; Precision
          </button>
        </nav>
      </div>
    </footer>
  );
}
