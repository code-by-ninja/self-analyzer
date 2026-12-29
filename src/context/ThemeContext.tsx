import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';
type Accent = 'aurora' | 'ocean' | 'ember' | 'forest';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  accent: Accent;
  setAccent: (accent: Accent) => void;
  isDark: boolean;
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
  compactMode: boolean;
  setCompactMode: (val: boolean) => void;
  zenMode: boolean;
  setZenMode: (val: boolean) => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const ACCENTS: Accent[] = ['aurora', 'ocean', 'ember', 'forest'];

function readBooleanPreference(key: string, fallback: boolean): boolean {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value === 'true';
  } catch {
    return fallback;
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('aether_theme');
      return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [accent, setAccentState] = useState<Accent>(() => {
    try {
      const saved = localStorage.getItem('aether_accent') as Accent | null;
      return saved && ACCENTS.includes(saved) ? saved : 'aurora';
    } catch {
      return 'aurora';
    }
  });
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return readBooleanPreference('aether_reduced_motion', !!prefersReduced);
  });
  const [compactMode, setCompactModeState] = useState<boolean>(() => readBooleanPreference('aether_compact_mode', false));
  const [zenMode, setZenModeState] = useState<boolean>(() => readBooleanPreference('aether_zen_mode', false));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDark, setIsDark] = useState(() => theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches));

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = () => {
      const activeIsDark = theme === 'system' ? mediaQuery.matches : theme === 'dark';
      setIsDark(activeIsDark);
      root.classList.toggle('dark', activeIsDark);
      root.style.colorScheme = activeIsDark ? 'dark' : 'light';
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', activeIsDark ? '#080910' : '#f5f6fb');
    };
    updateTheme();
    mediaQuery.addEventListener?.('change', updateTheme);
    return () => mediaQuery.removeEventListener?.('change', updateTheme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    try { localStorage.setItem('aether_accent', accent); } catch { /* storage may be disabled */ }
  }, [accent]);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const persist = (key: string, value: string) => {
    try { localStorage.setItem(key, value); } catch { /* preferences remain active for this session */ }
  };
  const setTheme = (value: Theme) => { setThemeState(value); persist('aether_theme', value); };
  const setAccent = (value: Accent) => setAccentState(ACCENTS.includes(value) ? value : 'aurora');
  const setReducedMotion = (value: boolean) => { setReducedMotionState(value); persist('aether_reduced_motion', String(value)); };
  const setCompactMode = (value: boolean) => { setCompactModeState(value); persist('aether_compact_mode', String(value)); };
  const setZenMode = (value: boolean) => { setZenModeState(value); persist('aether_zen_mode', String(value)); };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  };

  return (
    <ThemeContext.Provider value={{
      theme, setTheme, accent, setAccent, isDark,
      reducedMotion, setReducedMotion, compactMode, setCompactMode,
      zenMode, setZenMode, isFullscreen, toggleFullscreen,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
