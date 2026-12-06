import React from 'react';
import { Outlet } from 'react-router-dom';
import { HeartPulse, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export function AuthLayout() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="relative flex min-h-screen flex-col bg-slate-50 text-slate-800 lg:flex-row dark:bg-slate-950 dark:text-slate-100">
      <button
        type="button"
        onClick={toggleTheme}
        className="fixed top-4 right-4 z-20 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-xs transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
        aria-label="Toggle theme"
      >
        {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
      </button>

      {/* Left Brand Showcase */}
      <div className="hidden flex-col justify-between bg-slate-900 p-10 text-white lg:flex lg:w-[44%]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
            <HeartPulse className="h-6 w-6" />
          </div>
          <div>
            <span className="font-display text-xl font-extrabold">
              FitTrack <span className="text-emerald-400">Pro</span>
            </span>
            <p className="text-xs text-slate-400">Personal Health &amp; Fitness Analytics</p>
          </div>
        </div>

        <div className="my-auto space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            100% Frontend Demo • Persistent LocalStorage
          </div>
          <h2 className="font-display text-3xl leading-tight font-extrabold">
            Track movement, workouts, nutrition, sleep &amp; goals in one clean space.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Built with React, Tailwind CSS, and Recharts. Every metric you log stays saved right in
            your browser across refreshes—no external backend required.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-slate-200">
            {[
              'Interactive daily activity, workout timer & macro tracking',
              'Hydration waves, overnight sleep duration & BMI screening',
              'Export all fitness logs anytime as CSV',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <p>
            <strong>Demo Notice:</strong> Authentication is simulated locally in your browser using
            LocalStorage and is not intended for production-grade security.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
              <HeartPulse className="h-5 w-5" />
            </div>
            <span className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              FitTrack <span className="text-emerald-500">Pro</span>
            </span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
