import React, { useMemo, useState } from 'react';
import {
  Footprints,
  Plus,
  Pencil,
  Trash2,
  Flame,
  Route,
  Clock,
  Calendar as CalendarIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import { ChartCard } from '../components/charts/ChartCard';
import { Modal } from '../components/common/Modal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { DateFilter } from '../components/common/DateFilter';
import { EmptyState } from '../components/common/EmptyState';
import {
  getTodayISO,
  getDateRange,
  formatDateDisplay,
  formatShortDay,
  isWithinLastDays,
} from '../utils/dateUtils';
import { estimateWorkoutCalories } from '../utils/calculations';

const ACTIVITY_TYPES = ['Walking', 'Running', 'Cycling', 'HIIT', 'Yoga', 'Strength Training', 'Other'];

const EMPTY_FORM = {
  title: '',
  type: 'Walking',
  date: getTodayISO(),
  steps: '',
  distance: '',
  duration: '',
  calories: '',
  notes: '',
};

export default function Activity() {
  const { activities, addActivity, updateActivity, deleteActivity, latestHealth } = useFitness();

  const [rangeDays, setRangeDays] = useState(7);
  const [specificDate, setSpecificDate] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filteredActivities = useMemo(() => {
    return [...activities]
      .filter((a) => {
        if (specificDate && a.date !== specificDate) return false;
        if (!specificDate && !isWithinLastDays(a.date, rangeDays)) return false;
        if (typeFilter !== 'All' && a.type !== typeFilter) return false;
        return true;
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [activities, specificDate, rangeDays, typeFilter]);

  const totals = useMemo(() => {
    return filteredActivities.reduce(
      (acc, item) => ({
        steps: acc.steps + Number(item.steps || 0),
        distance: Number((acc.distance + Number(item.distance || 0)).toFixed(1)),
        duration: acc.duration + Number(item.duration || 0),
        calories: acc.calories + Number(item.calories || 0),
      }),
      { steps: 0, distance: 0, duration: 0, calories: 0 }
    );
  }, [filteredActivities]);

  const chartData = useMemo(() => {
    const days = rangeDays === 1 ? 7 : Math.min(rangeDays, 30);
    return getDateRange(days).map((d) => {
      const dayItems = activities.filter((a) => a.date === d);
      return {
        label: days <= 7 ? formatShortDay(d) : formatDateDisplay(d, { month: 'short', day: 'numeric' }),
        steps: dayItems.reduce((s, x) => s + Number(x.steps || 0), 0),
        calories: dayItems.reduce((s, x) => s + Number(x.calories || 0), 0),
      };
    });
  }, [activities, rangeDays]);

  // 14-day calendar activity heatmap grid
  const calendarDays = useMemo(() => {
    return getDateRange(14).map((d) => {
      const daySteps = activities
        .filter((a) => a.date === d)
        .reduce((s, x) => s + Number(x.steps || 0), 0);
      return {
        date: d,
        dayNum: d.slice(8),
        label: formatShortDay(d),
        steps: daySteps,
      };
    });
  }, [activities]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ ...EMPTY_FORM, date: specificDate || getTodayISO() });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      title: item.title || '',
      type: item.type || 'Walking',
      date: item.date || getTodayISO(),
      steps: item.steps ?? '',
      distance: item.distance ?? '',
      duration: item.duration ?? '',
      calories: item.calories ?? '',
      notes: item.notes || '',
    });
    setModalOpen(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const durationNum = Number(form.duration || 0);
    const autoCalories =
      form.calories !== ''
        ? Number(form.calories)
        : estimateWorkoutCalories(form.type, durationNum, latestHealth?.weight || 70);

    const payload = {
      title: form.title.trim() || `${form.type} Session`,
      type: form.type,
      date: form.date || getTodayISO(),
      steps: Number(form.steps || 0),
      distance: Number(form.distance || 0),
      duration: durationNum,
      calories: autoCalories,
      notes: form.notes.trim(),
    };

    if (editingItem) {
      updateActivity(editingItem.id, payload);
    } else {
      addActivity(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Daily &amp; Historical Activity
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track steps, walking, running, cycling, and daily movement.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
        >
          <Plus className="h-4 w-4" />
          Add Activity
        </button>
      </div>

      {/* Quick-add Bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <span className="mr-1 text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
          Quick Log:
        </span>
        {[
          { label: '+2,000 Steps', title: 'Brisk Walk', type: 'Walking', steps: 2000, distance: 1.5, duration: 20, calories: 85 },
          { label: '+30m Run', title: 'Outdoor Run', type: 'Running', steps: 4200, distance: 4.5, duration: 30, calories: 310 },
          { label: '+30m Cycling', title: 'Cycling Ride', type: 'Cycling', steps: 1200, distance: 10.0, duration: 30, calories: 255 },
          { label: '+15m Mobility Walk', title: 'Evening Walk', type: 'Walking', steps: 1600, distance: 1.2, duration: 15, calories: 60 },
        ].map((q) => (
          <button
            key={q.label}
            type="button"
            onClick={() => addActivity({ ...q, date: getTodayISO() })}
            className="rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DateFilter
          options={[
            { label: 'Today', value: 1 },
            { label: 'Weekly (7d)', value: 7 },
            { label: 'Monthly (30d)', value: 30 },
          ]}
          value={specificDate ? null : rangeDays}
          onChange={(val) => {
            setSpecificDate('');
            setRangeDays(val);
          }}
          showSpecificDate
          selectedDate={specificDate}
          onDateChange={(d) => setSpecificDate(d)}
        />

        <div className="flex items-center gap-2">
          {specificDate && (
            <button
              type="button"
              onClick={() => setSpecificDate('')}
              className="rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400"
            >
              Clear date
            </button>
          )}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="All">All Types</option>
            {ACTIVITY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Footprints className="h-4 w-4 text-emerald-500" />
            Total Steps
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {totals.steps.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Route className="h-4 w-4 text-sky-500" />
            Distance
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {totals.distance} km
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Clock className="h-4 w-4 text-purple-500" />
            Active Minutes
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {totals.duration} min
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Flame className="h-4 w-4 text-orange-500" />
            Calories Burned (est.)
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {totals.calories.toLocaleString()} kcal
          </p>
        </div>
      </div>

      {/* Charts + 14-Day Calendar Strip */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          title="Activity Steps & Burn Trend"
          subtitle={`Showing ${rangeDays === 1 ? 'last 7 days' : `last ${rangeDays} days`}`}
          className="lg:col-span-2"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="steps" name="Steps" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-emerald-500" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              14-Day Activity Calendar
            </h3>
          </div>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Click any day to filter logs for that date.
          </p>
          <div className="grid grid-cols-7 gap-2">
            {calendarDays.map((day) => {
              const active = specificDate === day.date;
              const intensity =
                day.steps >= 9000
                  ? 'bg-emerald-500 text-white'
                  : day.steps >= 4000
                  ? 'bg-emerald-200 text-emerald-900 dark:bg-emerald-900/70 dark:text-emerald-100'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400';
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSpecificDate(active ? '' : day.date)}
                  title={`${day.date}: ${day.steps.toLocaleString()} steps`}
                  className={`flex flex-col items-center justify-center rounded-xl py-2 text-xs font-semibold transition ${intensity} ${
                    active ? 'ring-2 ring-slate-900 dark:ring-white' : ''
                  }`}
                >
                  <span className="text-[10px] opacity-80">{day.label}</span>
                  <span>{day.dayNum}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Activity History List */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">
          Activity History ({filteredActivities.length})
        </h3>
        {filteredActivities.length === 0 ? (
          <EmptyState
            icon={Footprints}
            title="No activities match this filter"
            description="Log a walk, run, cycling session, or clear your date filter to see past records."
            actionLabel="Add Activity"
            onAction={openAddModal}
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredActivities.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {item.type}
                    </span>
                    <span className="text-xs text-slate-400">
                      {formatDateDisplay(item.date)}
                    </span>
                  </div>
                  {item.notes && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.notes}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                  <div className="flex flex-wrap gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <span>{Number(item.steps || 0).toLocaleString()} steps</span>
                    <span>• {item.distance || 0} km</span>
                    <span>• {item.duration || 0} min</span>
                    <span className="font-semibold text-orange-600 dark:text-orange-400">
                      • {item.calories || 0} kcal
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                      aria-label="Edit activity"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                      aria-label="Delete activity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Activity Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Activity' : 'Log New Activity'}
        subtitle="Leave calories blank to auto-estimate from activity type & duration."
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Activity Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Morning Walk / City Run"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {ACTIVITY_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Steps
              </label>
              <input
                type="number"
                min={0}
                value={form.steps}
                onChange={(e) => setForm({ ...form, steps: e.target.value })}
                placeholder="e.g. 4500"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Distance (km)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={form.distance}
                onChange={(e) => setForm({ ...form, distance: e.target.value })}
                placeholder="e.g. 3.5"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={0}
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 35"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Calories Burned (est. kcal)
              </label>
              <input
                type="number"
                min={0}
                value={form.calories}
                onChange={(e) => setForm({ ...form, calories: e.target.value })}
                placeholder="Auto if blank"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Notes
              </label>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Optional route or pace notes"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              {editingItem ? 'Save Changes' : 'Log Activity'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteActivity(deleteTarget.id)}
        title="Delete Activity"
        message={`Remove "${deleteTarget?.title}" from your activity log?`}
        confirmText="Delete"
      />
    </div>
  );
}
