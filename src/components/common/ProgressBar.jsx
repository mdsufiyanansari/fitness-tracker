import React from 'react';

const COLOR_MAP = {
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  orange: 'bg-orange-500',
  indigo: 'bg-indigo-500',
  purple: 'bg-purple-500',
  rose: 'bg-rose-500',
  amber: 'bg-amber-500',
  teal: 'bg-teal-500',
};

export function ProgressBar({
  value = 0,
  color = 'emerald',
  height = 'h-2.5',
  showLabel = false,
  className = '',
}) {
  const pct = Math.max(0, Math.min(100, Number(value || 0)));
  const barColor = COLOR_MAP[color] || COLOR_MAP.emerald;

  return (
    <div className={`w-full ${className}`}>
      <div
        className={`w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 ${height}`}
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`${height} rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 flex justify-end text-xs font-medium text-slate-500 dark:text-slate-400">
          {pct}%
        </div>
      )}
    </div>
  );
}
