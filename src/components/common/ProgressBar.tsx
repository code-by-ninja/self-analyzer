import React from 'react';
import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';

interface ProgressBarProps {
  value: number; // 0 to 100
  color?: string;
  heightClass?: string;
  showLabel?: boolean;
}

export function ProgressBar({
  value,
  color = '#3B82F6',
  heightClass = 'h-2',
  showLabel = false,
}: ProgressBarProps) {
  const { reducedMotion } = useTheme();
  const clamped = Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center text-xs font-mono tabular-nums text-neutral-500 dark:text-neutral-400 mb-1.5">
          <span>Progress</span>
          <span className="font-semibold text-neutral-800 dark:text-neutral-200">{clamped}%</span>
        </div>
      )}
      <div className={`w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden ${heightClass}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{
            duration: reducedMotion ? 0 : 0.6,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
