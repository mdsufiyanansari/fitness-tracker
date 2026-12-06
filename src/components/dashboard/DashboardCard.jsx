import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { ProgressBar } from '../common/ProgressBar';

const ICON_BG_MAP = {
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
};

export function DashboardCard({
  title,
  value,
  targetLabel,
  percentage = 0,
  icon: Icon,
  color = 'emerald',
  deltaText,
  deltaDirection = 'neutral', // 'up' | 'down' | 'neutral'
  badge,
  onClick,
}) {
  const iconBg = ICON_BG_MAP[color] || ICON_BG_MAP.emerald;

  const deltaStyle =
    deltaDirection === 'up'
      ? 'text-emerald-600 dark:text-emerald-400'
      : deltaDirection === 'down'
      ? 'text-rose-600 dark:text-rose-400'
      : 'text-slate-500 dark:text-slate-400';

  const DeltaIcon =
    deltaDirection === 'up' ? TrendingUp : deltaDirection === 'down' ? TrendingDown : Minus;

  return (
    <div
      onClick={onClick}
      className={`group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              {title}
            </p>
            {badge && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {badge}
              </span>
            )}
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">{targetLabel}</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">{percentage}%</span>
        </div>
        <ProgressBar value={percentage} color={color} height="h-2" />
      </div>

      {deltaText && (
        <div className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${deltaStyle}`}>
          <DeltaIcon className="h-3.5 w-3.5" />
          <span>{deltaText}</span>
        </div>
      )}
    </div>
  );
}
