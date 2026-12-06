import React, { useMemo, useState } from 'react';
import { Target, Plus, Pencil, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { ProgressBar } from '../components/common/ProgressBar';
import { Modal } from '../components/common/Modal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { EmptyState } from '../components/common/EmptyState';
import { calculatePercentage } from '../utils/calculations';
import { formatDateDisplay, getOffsetDateISO, isWithinLastDays } from '../utils/dateUtils';

const GOAL_CATEGORIES = ['Steps', 'Weight', 'Hydration', 'Workouts', 'Sleep', 'Fitness'];

const EMPTY_GOAL = {
  title: '',
  category: 'Fitness',
  current: 0,
  target: 10,
  unit: 'sessions',
  targetDate: getOffsetDateISO(30),
  completed: false,
};

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal, todaySummary, workouts } = useFitness();

  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_GOAL);

  const weeklyWorkoutCount = useMemo(
    () => workouts.filter((w) => isWithinLastDays(w.date, 7)).length,
    [workouts]
  );

  const enrichedGoals = useMemo(() => {
    return goals.map((g) => {
      let liveCurrent = Number(g.current || 0);
      if (g.autoSync === 'steps') liveCurrent = todaySummary.steps;
      else if (g.autoSync === 'water') liveCurrent = todaySummary.waterLiters;
      else if (g.autoSync === 'sleep') liveCurrent = todaySummary.sleepHours;
      else if (g.autoSync === 'weeklyWorkouts') liveCurrent = weeklyWorkoutCount;

      const isCompleted = Boolean(g.completed) || (g.autoSync && liveCurrent >= g.target);
      const pct =
        g.category === 'Weight' && g.target < liveCurrent
          ? Math.max(0, Math.min(100, Math.round((g.target / liveCurrent) * 100)))
          : calculatePercentage(liveCurrent, g.target);

      return { ...g, liveCurrent, isCompleted, pct };
    });
  }, [goals, todaySummary, weeklyWorkoutCount]);

  const visibleGoals = useMemo(() => {
    if (filter === 'Active') return enrichedGoals.filter((g) => !g.isCompleted);
    if (filter === 'Completed') return enrichedGoals.filter((g) => g.isCompleted);
    return enrichedGoals;
  }, [enrichedGoals, filter]);

  const openAdd = () => {
    setEditingGoal(null);
    setForm(EMPTY_GOAL);
    setModalOpen(true);
  };

  const openEdit = (g) => {
    setEditingGoal(g);
    setForm({
      title: g.title,
      category: g.category,
      current: g.current,
      target: g.target,
      unit: g.unit,
      targetDate: g.targetDate || getOffsetDateISO(14),
      completed: g.completed,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: form.title.trim(),
      category: form.category,
      current: Number(form.current || 0),
      target: Number(form.target || 1),
      unit: form.unit.trim(),
      targetDate: form.targetDate,
      completed: Boolean(form.completed),
    };
    if (editingGoal) {
      updateGoal(editingGoal.id, payload);
    } else {
      addGoal(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Personal Fitness Goals
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Set measurable targets, update progress, and celebrate milestones.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
        >
          <Plus className="h-4 w-4" />
          Create Goal
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {['All', 'Active', 'Completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === tab
                  ? 'bg-emerald-500 text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <p className="text-xs font-semibold text-slate-500">
          {enrichedGoals.filter((g) => g.isCompleted).length} of {enrichedGoals.length} completed
        </p>
      </div>

      {/* Goal Cards */}
      {visibleGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals in this view"
          description="Create a goal like 'Lose 5 kg' or 'Walk 10,000 steps daily' to track progress."
          actionLabel="Create Goal"
          onAction={openAdd}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleGoals.map((goal) => (
            <div
              key={goal.id}
              className={`rounded-2xl border p-5 shadow-xs transition ${
                goal.isCompleted
                  ? 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                  : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => updateGoal(goal.id, { completed: !goal.completed })}
                    className="mt-0.5 text-emerald-500 hover:scale-105"
                    aria-label="Toggle goal completion"
                  >
                    {goal.isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 fill-emerald-500 text-white" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-400" />
                    )}
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`font-display text-base font-bold ${
                          goal.isCompleted
                            ? 'text-emerald-800 line-through dark:text-emerald-300'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {goal.title}
                      </h3>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {goal.category}
                      </span>
                    </div>
                    {goal.targetDate && (
                      <p className="mt-0.5 text-xs text-slate-500">
                        Target date: {formatDateDisplay(goal.targetDate)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(goal)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                    aria-label="Edit goal"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(goal)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Delete goal"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">
                    {goal.liveCurrent} / {goal.target} {goal.unit}
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">{goal.pct}%</span>
                </div>
                <ProgressBar value={goal.pct} color="emerald" height="h-2.5" />
              </div>

              {!goal.autoSync && !goal.isCompleted && (
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateGoal(goal.id, {
                        current: Number((Number(goal.current || 0) + 1).toFixed(1)),
                      })
                    }
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-950/50 dark:text-emerald-300"
                  >
                    +1 {goal.unit || 'progress'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Goal Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGoal ? 'Edit Goal' : 'Create New Goal'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Goal Title
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Run 50 km this month"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target Date
              </label>
              <input
                type="date"
                value={form.targetDate}
                onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Current Value
              </label>
              <input
                type="number"
                step="0.1"
                value={form.current}
                onChange={(e) => setForm({ ...form, current: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target Value
              </label>
              <input
                type="number"
                step="0.1"
                value={form.target}
                onChange={(e) => setForm({ ...form, target: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div className="col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Unit (e.g. steps, kg, L, sessions, hrs)
              </label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
              {editingGoal ? 'Update Goal' : 'Create Goal'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteGoal(deleteTarget.id)}
        title="Delete Goal"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
      />
    </div>
  );
}
