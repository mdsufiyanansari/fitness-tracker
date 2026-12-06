import React, { useMemo, useState } from 'react';
import { Moon, Plus, Trash2, Sparkles, Target, Clock } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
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
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import {
  calculateSleepDuration,
  formatDateDisplay,
  formatShortDay,
  getDateRange,
  getTodayISO,
} from '../utils/dateUtils';

const SLEEP_QUALITIES = ['Poor', 'Fair', 'Good', 'Excellent'];

const QUALITY_BADGES = {
  Poor: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  Fair: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  Good: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  Excellent: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
};

export default function SleepTracker() {
  const { sleep, addSleepLog, deleteSleepLog, settings, updateSettings } = useFitness();

  const [form, setForm] = useState({
    date: getTodayISO(),
    sleepTime: '23:00',
    wakeTime: '07:00',
    quality: 'Good',
    notes: '',
  });
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [sleepGoalInput, setSleepGoalInput] = useState(settings.sleepGoalHours || 8);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const sleepGoal = settings.sleepGoalHours || 8;
  const computedPreview = useMemo(
    () => calculateSleepDuration(form.sleepTime, form.wakeTime),
    [form.sleepTime, form.wakeTime]
  );

  const sortedHistory = useMemo(
    () => [...sleep].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [sleep]
  );

  const stats = useMemo(() => {
    if (sleep.length === 0) return { avgHours: 0, bestHours: 0, onTargetCount: 0 };
    const total = sleep.reduce((s, x) => s + Number(x.duration || 0), 0);
    const bestHours = sleep.reduce((m, x) => Math.max(m, Number(x.duration || 0)), 0);
    const onTargetCount = sleep.filter((x) => Number(x.duration || 0) >= sleepGoal).length;
    return {
      avgHours: Number((total / sleep.length).toFixed(1)),
      bestHours,
      onTargetCount,
    };
  }, [sleep, sleepGoal]);

  const weeklyChartData = useMemo(() => {
    return getDateRange(7).map((d) => {
      const entry = sleep.find((s) => s.date === d);
      return {
        day: formatShortDay(d),
        hours: entry ? Number(entry.duration || 0) : 0,
      };
    });
  }, [sleep]);

  const suggestions = useMemo(() => {
    const tips = [];
    if (stats.avgHours < sleepGoal) {
      tips.push(
        `Your average sleep (${stats.avgHours}h) is below your ${sleepGoal}h goal—try moving bedtime 30 minutes earlier.`
      );
    } else {
      tips.push(
        `Great job averaging ${stats.avgHours}h of sleep—maintain a consistent wake-up time even on weekends.`
      );
    }
    tips.push('Dim bright screens 45 minutes before bed and keep your bedroom cool and dark.');
    tips.push('Avoid heavy meals or caffeine within 4–6 hours of your planned sleep time.');
    return tips;
  }, [stats.avgHours, sleepGoal]);

  const handleLogSleep = (e) => {
    e.preventDefault();
    addSleepLog({
      date: form.date || getTodayISO(),
      sleepTime: form.sleepTime,
      wakeTime: form.wakeTime,
      duration: computedPreview.hours,
      quality: form.quality,
      notes: form.notes.trim(),
    });
    setForm((prev) => ({ ...prev, notes: '' }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Sleep &amp; Recovery Tracker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Log bedtime and wake-up time with automatic overnight duration calculation.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSleepGoalInput(sleepGoal);
            setGoalModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <Target className="h-4 w-4 text-indigo-500" />
          Sleep Goal: {sleepGoal} hrs
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500">Average Sleep Duration</p>
          <p className="mt-2 font-display text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {stats.avgHours} hrs
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500">Longest Rest Logged</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {stats.bestHours} hrs
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500">Nights Meeting Goal</p>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {stats.onTargetCount} / {sleep.length}
          </p>
        </div>
      </div>

      {/* Log Form + Weekly Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleLogSleep}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Log Sleep Session
          </h3>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Date (Morning of Wake-Up)
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Sleep Time
              </label>
              <input
                type="time"
                value={form.sleepTime}
                onChange={(e) => setForm({ ...form, sleepTime: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Wake-Up Time
              </label>
              <input
                type="time"
                value={form.wakeTime}
                onChange={(e) => setForm({ ...form, wakeTime: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-indigo-50/80 px-3.5 py-2.5 text-xs dark:bg-indigo-950/40">
            <span className="flex items-center gap-1.5 font-medium text-indigo-800 dark:text-indigo-200">
              <Clock className="h-4 w-4" />
              Calculated Duration
            </span>
            <span className="font-display text-sm font-bold text-indigo-700 dark:text-indigo-300">
              {computedPreview.formatted} ({computedPreview.hours} hrs)
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Sleep Quality
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {SLEEP_QUALITIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setForm({ ...form, quality: q })}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${
                    form.quality === q
                      ? 'bg-indigo-500 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Notes
            </label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional recovery or dream notes"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
          >
            <Plus className="h-4 w-4" />
            Save Sleep Log
          </button>
        </form>

        <div className="space-y-6 lg:col-span-2">
          <ChartCard title="Weekly Sleep Duration" subtitle="Hours slept vs daily target">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <YAxis domain={[0, 12]} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <Tooltip formatter={(v) => `${v} hrs`} />
                  <ReferenceLine y={sleepGoal} stroke="#10b981" strokeDasharray="4 4" />
                  <Area
                    type="monotone"
                    dataKey="hours"
                    name="Hours"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fill="url(#sleepGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/60 p-5 dark:border-indigo-900/50 dark:bg-indigo-950/30">
            <div className="mb-2 flex items-center gap-2 font-display text-sm font-bold text-indigo-900 dark:text-indigo-200">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              Sleep Improvement Suggestions
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-indigo-900/80 dark:text-indigo-200/80">
              {suggestions.map((tip) => (
                <li key={tip}>• {tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Sleep History */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">
          Sleep History ({sortedHistory.length})
        </h3>
        {sortedHistory.length === 0 ? (
          <EmptyState
            icon={Moon}
            title="No sleep records yet"
            description="Log your bedtime and wake-up time above to track sleep consistency."
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sortedHistory.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatDateDisplay(item.date)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        QUALITY_BADGES[item.quality] || QUALITY_BADGES.Good
                      }`}
                    >
                      {item.quality}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.sleepTime} → {item.wakeTime}
                    {item.notes ? ` • ${item.notes}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-sm font-bold text-indigo-600 dark:text-indigo-400">
                    {item.duration} hrs
                  </span>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Delete sleep log"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sleep Goal Modal */}
      <Modal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title="Set Sleep Target"
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Target Sleep Hours per Night
            </label>
            <input
              type="number"
              step="0.5"
              min={4}
              max={12}
              value={sleepGoalInput}
              onChange={(e) => setSleepGoalInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              updateSettings({ sleepGoalHours: Number(sleepGoalInput || 8) });
              setGoalModalOpen(false);
            }}
            className="w-full rounded-xl bg-indigo-500 py-2 text-sm font-semibold text-white hover:bg-indigo-600"
          >
            Save Sleep Goal
          </button>
        </div>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteSleepLog(deleteTarget.id)}
        title="Delete Sleep Log"
        message={`Remove sleep record for ${formatDateDisplay(deleteTarget?.date)}?`}
        confirmText="Delete"
      />
    </div>
  );
}
