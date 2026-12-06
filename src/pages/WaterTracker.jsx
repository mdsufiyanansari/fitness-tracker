import React, { useMemo, useState } from 'react';
import { Droplets, Plus, Undo2, Trash2, Sparkles, Target } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import { ChartCard } from '../components/charts/ChartCard';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { getTodayISO, getDateRange, formatShortDay } from '../utils/dateUtils';
import { calculatePercentage } from '../utils/calculations';

export default function WaterTracker() {
  const {
    water,
    settings,
    updateSettings,
    addWaterIntake,
    removeLastWaterEntry,
    deleteWaterEntry,
  } = useFitness();

  const [customMl, setCustomMl] = useState('350');
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalLiters, setGoalLiters] = useState((settings.waterGoalMl || 3000) / 1000);

  const today = getTodayISO();
  const goalMl = settings.waterGoalMl || 3000;

  const todayEntries = useMemo(
    () => water.filter((entry) => entry.date === today),
    [water, today]
  );

  const todayTotalMl = useMemo(
    () => todayEntries.reduce((sum, entry) => sum + Number(entry.amount || 0), 0),
    [todayEntries]
  );

  const percentage = calculatePercentage(todayTotalMl, goalMl);

  const motivationalMessage = useMemo(() => {
    if (percentage === 0) return 'Start your morning with a refreshing glass of water!';
    if (percentage < 40) return 'Good start! Keep a water bottle nearby for steady sips.';
    if (percentage < 75) return 'More than halfway there—stay consistent through the afternoon!';
    if (percentage < 100) return 'Almost at your daily hydration target. Just a little more!';
    return 'Hydration goal achieved! Great job keeping your body well-hydrated today.';
  }, [percentage]);

  const weeklyChartData = useMemo(() => {
    return getDateRange(7).map((d) => {
      const totalMl = water
        .filter((w) => w.date === d)
        .reduce((sum, w) => sum + Number(w.amount || 0), 0);
      return {
        day: formatShortDay(d),
        liters: Number((totalMl / 1000).toFixed(2)),
      };
    });
  }, [water]);

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const amt = Number(customMl);
    if (!amt || amt <= 0) return;
    addWaterIntake(amt, today);
    setCustomMl('');
  };

  const handleSaveGoal = (e) => {
    e.preventDefault();
    const ml = Math.max(500, Math.round(Number(goalLiters || 3) * 1000));
    updateSettings({ waterGoalMl: ml });
    setGoalModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Water Intake Tracker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Stay hydrated with one-tap drink logs and daily hydration targets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setGoalLiters(goalMl / 1000);
            setGoalModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <Target className="h-4 w-4 text-sky-500" />
          Daily Goal: {(goalMl / 1000).toFixed(1)} L
        </button>
      </div>

      {/* Main Interactive Tank + Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          {/* Animated Water Vessel */}
          <div className="relative h-56 w-40 overflow-hidden rounded-3xl border-4 border-sky-200 bg-sky-50/50 shadow-inner dark:border-sky-900 dark:bg-slate-950">
            <div
              className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-600 via-sky-500 to-cyan-400 transition-all duration-700 ease-out"
              style={{ height: `${percentage}%` }}
            >
              <svg
                viewBox="0 0 240 24"
                preserveAspectRatio="none"
                className="water-wave absolute -top-3 left-0 h-4 w-[200%] fill-cyan-400/90"
              >
                <path d="M0,12 C30,22 60,2 90,12 C120,22 150,2 180,12 C210,22 240,2 240,12 L240,24 L0,24 Z" />
              </svg>
            </div>
            <div className="relative z-10 flex h-full flex-col items-center justify-center">
              <span className="font-display text-3xl font-extrabold text-slate-900 drop-shadow-xs dark:text-white">
                {percentage}%
              </span>
              <span className="mt-1 rounded-full bg-white/85 px-2.5 py-0.5 text-xs font-bold text-sky-700 shadow-xs">
                {(todayTotalMl / 1000).toFixed(2)} L / {(goalMl / 1000).toFixed(1)} L
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-sky-50 px-3.5 py-2.5 text-xs font-medium text-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
            <Sparkles className="h-4 w-4 shrink-0 text-sky-500" />
            <span>{motivationalMessage}</span>
          </div>
        </div>

        {/* Quick Add & Custom Controls */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Quick Add Water
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tap a preset volume or enter a custom amount in milliliters.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[250, 500, 750].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => addWaterIntake(amt, today)}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-sky-200 bg-sky-50/70 py-4 text-sky-700 transition hover:-translate-y-0.5 hover:bg-sky-500 hover:text-white dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-600"
                >
                  <Droplets className="h-5 w-5" />
                  <span className="font-display text-base font-bold">+{amt} ml</span>
                </button>
              ))}
            </div>

            <form onSubmit={handleCustomSubmit} className="mt-5 flex flex-wrap gap-2.5">
              <input
                type="number"
                min={50}
                max={3000}
                step={25}
                value={customMl}
                onChange={(e) => setCustomMl(e.target.value)}
                placeholder="Custom amount (ml)"
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
              >
                <Plus className="h-4 w-4" />
                Add Custom
              </button>
              <button
                type="button"
                disabled={todayEntries.length === 0}
                onClick={() => removeLastWaterEntry(today)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Undo2 className="h-4 w-4" />
                Undo Last
              </button>
            </form>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4 text-center dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500">Logged Today</p>
              <p className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                {todayTotalMl} ml
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Remaining</p>
              <p className="mt-0.5 font-display text-lg font-bold text-sky-600 dark:text-sky-400">
                {Math.max(0, goalMl - todayTotalMl)} ml
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Glasses (250ml)</p>
              <p className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                {(todayTotalMl / 250).toFixed(1)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Chart & Today's History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          title="Weekly Hydration (Liters)"
          subtitle="7-day daily water intake vs target"
          className="lg:col-span-2"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip formatter={(val) => `${val} L`} />
                <ReferenceLine
                  y={goalMl / 1000}
                  stroke="#10b981"
                  strokeDasharray="4 4"
                  label={{ value: 'Goal', position: 'right', fontSize: 11, fill: '#10b981' }}
                />
                <Bar dataKey="liters" name="Liters" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-white">
            Today&apos;s Water History ({todayEntries.length})
          </h3>
          {todayEntries.length === 0 ? (
            <EmptyState
              icon={Droplets}
              title="No water logged today"
              description="Tap +250ml or +500ml above to log your first glass."
            />
          ) : (
            <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
              {todayEntries.map((entry) => (
                <div key={entry.id} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
                      <Droplets className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {entry.amount} ml
                      </p>
                      <p className="text-[11px] text-slate-400">{entry.time || 'Logged today'}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteWaterEntry(entry.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    aria-label="Delete water entry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Edit Goal Modal */}
      <Modal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title="Set Daily Water Goal"
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Target Liters per Day
            </label>
            <input
              type="number"
              step="0.25"
              min={1}
              max={8}
              value={goalLiters}
              onChange={(e) => setGoalLiters(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-sky-500 py-2 text-sm font-semibold text-white hover:bg-sky-600"
          >
            Update Water Goal
          </button>
        </form>
      </Modal>
    </div>
  );
}
