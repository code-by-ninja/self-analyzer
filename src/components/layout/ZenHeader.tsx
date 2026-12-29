import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useLifeOS } from '../../context/LifeOSContext';
import { EyeOff, Sun, Moon, Maximize2, Minimize2 } from 'lucide-react';

export function ZenHeader() {
  const { setZenMode, theme, setTheme, isDark, isFullscreen, toggleFullscreen } = useTheme();
  const { currentMode, setCurrentMode } = useLifeOS();

  return (
    <header className="h-14 px-6 flex items-center justify-between border-b border-neutral-200/60 dark:border-neutral-800/60 bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <span className="text-xs font-bold font-mono tracking-wider text-neutral-400 uppercase">
          Zen Mode · {currentMode}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setZenMode(false)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 transition-colors shadow-xs cursor-pointer ml-2"
        >
          <EyeOff className="w-3.5 h-3.5" />
          <span>Exit Zen</span>
        </button>
      </div>
    </header>
  );
}
