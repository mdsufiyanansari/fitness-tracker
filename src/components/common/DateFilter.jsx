import React from 'react';
import { Calendar } from 'lucide-react';

export function DateFilter({
  options = [
    { label: 'Last 7 days', value: 7 },
    { label: 'Last 30 days', value: 30 },
    { label: 'Last 90 days', value: 90 },
  ],
  value,
  onChange,
  selectedDate,
  onDateChange,
  showSpecificDate = false,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options && options.length > 0 && (
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          {options.map((opt) => {
            const active = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange?.(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {showSpecificDate && (
        <div className="relative flex items-center">
          <Calendar className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
          <input
            type="date"
            value={selectedDate || ''}
            onChange={(e) => onDateChange?.(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white py-1.5 pr-3 pl-9 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          />
        </div>
      )}
    </div>
  );
}
