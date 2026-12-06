import React from 'react';

export function LoadingState({ label = 'Loading your health insights...' }) {
  return (
    <div className="space-y-4 py-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-7 w-32 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>
      <p className="text-center text-sm text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}
