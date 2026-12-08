import { useCallback, useEffect, useState } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { OverviewPage } from './components/OverviewPage';
import { ToolWorkspace } from './components/ToolWorkspace';
import { TOOL_BY_ID, ToolCategory, ToolId } from './types/tools';

function parseHashTool(): ToolId | null {
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as ToolId;
  return raw && raw in TOOL_BY_ID ? raw : null;
}

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId | null>(() => parseHashTool());
  const [categoryFilter, setCategoryFilter] = useState<ToolCategory | 'all'>('all');
  const [commandOpen, setCommandOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('orvex-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage failures
    }
    return 'dark';
  });

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('orvex-theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  // Sync document title & URL hash
  useEffect(() => {
    if (activeTool) {
      const meta = TOOL_BY_ID[activeTool];
      document.title = `${meta.name} – ORVEX Tools`;
      if (window.location.hash !== `#${activeTool}`) {
        window.history.pushState(null, '', `#${activeTool}`);
      }
    } else {
      document.title = 'ORVEX Tools – Browser-Native Utilities by ORVEX Group';
      if (window.location.hash) {
        window.history.pushState(null, '', window.location.pathname + window.location.search);
      }
    }
  }, [activeTool]);

  // Support browser back/forward navigation
  useEffect(() => {
    const onHashChange = () => {
      setActiveTool(parseHashTool());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Quick Jump
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSelectTool = useCallback((id: ToolId) => {
    setActiveTool(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateOverview = useCallback((category?: ToolCategory | 'all') => {
    setActiveTool(null);
    if (category) {
      setCategoryFilter(category);
      if (category !== 'all') {
        setTimeout(() => {
          document.getElementById('tool-directory')?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-950 dark:bg-[#0A0A0A] dark:text-neutral-50 transition-colors duration-150">
      <Header
        activeCategoryFilter={categoryFilter}
        inWorkspace={activeTool !== null}
        onNavigateOverview={handleNavigateOverview}
        onOpenCommandPalette={() => setCommandOpen(true)}
      />

      {activeTool ? (
        <ToolWorkspace
          activeToolId={activeTool}
          theme={theme}
          onSelectTool={handleSelectTool}
          onNavigateOverview={() => handleNavigateOverview('all')}
          onToggleTheme={toggleTheme}
        />
      ) : (
        <OverviewPage
          activeCategory={categoryFilter}
          theme={theme}
          onChangeCategory={setCategoryFilter}
          onSelectTool={handleSelectTool}
          onToggleTheme={toggleTheme}
        />
      )}

      <Footer onNavigateOverview={handleNavigateOverview} />

      <CommandPalette
        isOpen={commandOpen}
        theme={theme}
        onClose={() => setCommandOpen(false)}
        onSelectTool={handleSelectTool}
        onToggleTheme={toggleTheme}
      />
    </div>
  );
}
