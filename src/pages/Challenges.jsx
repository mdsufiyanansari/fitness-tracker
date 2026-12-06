import React from 'react';
import { Trophy, Check, Flame, Sparkles } from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { ProgressBar } from '../components/common/ProgressBar';
import { calculatePercentage } from '../utils/calculations';

export default function Challenges() {
  const { challenges, toggleJoinChallenge, toggleChallengeDay } = useFitness();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Fitness Challenges
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Join multi-day challenges and check off each day as you build momentum.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
          <Trophy className="h-4 w-4" />
          {challenges.filter((c) => c.joined).length} Active Challenges
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {challenges.map((ch) => {
          const days = ch.streakDays || Array.from({ length: ch.durationDays }, () => false);
          const completed = days.filter(Boolean).length;
          const pct = calculatePercentage(completed, ch.durationDays);

          return (
            <div
              key={ch.id}
              className={`rounded-2xl border p-5 shadow-xs transition ${
                ch.joined
                  ? 'border-emerald-200 bg-white dark:border-emerald-900/50 dark:bg-slate-900'
                  : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {ch.category}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                      <Sparkles className="h-3 w-3" />
                      Badge: {ch.badge}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {ch.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {ch.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleJoinChallenge(ch.id)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    ch.joined
                      ? 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      : 'bg-emerald-500 text-white hover:bg-emerald-600'
                  }`}
                >
                  {ch.joined ? 'Joined ✓' : 'Join Challenge'}
                </button>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    <Flame className="h-3.5 w-3.5 text-orange-500" />
                    {completed} / {ch.durationDays} days completed
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">{pct}%</span>
                </div>
                <ProgressBar value={pct} color="emerald" height="h-2.5" />
              </div>

              {/* Interactive Day Checkboxes */}
              <div className="mt-4">
                <p className="mb-2 text-[11px] font-semibold text-slate-500 uppercase">
                  Daily Check-In Grid (Click day to toggle)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {days.map((checked, idx) => (
                    <button
                      key={`${ch.id}-d-${idx}`}
                      type="button"
                      onClick={() => toggleChallengeDay(ch.id, idx)}
                      title={`Day ${idx + 1}`}
                      className={`flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold transition ${
                        checked
                          ? 'bg-emerald-500 text-white shadow-2xs'
                          : 'border border-slate-200 bg-slate-50 text-slate-500 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {checked ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
