import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dumbbell,
  Play,
  Plus,
  Clock,
  Flame,
  Trash2,
  Target,
  CheckCircle2,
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
import { WORKOUT_CATEGORIES, WORKOUT_PLANS } from '../data/workoutPlans';
import { ChartCard } from '../components/charts/ChartCard';
import { Modal } from '../components/common/Modal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ProgressBar } from '../components/common/ProgressBar';
import {
  formatDateDisplay,
  formatShortDay,
  getDateRange,
  getTodayISO,
  isWithinLastDays,
} from '../utils/dateUtils';
import { calculatePercentage, estimateWorkoutCalories } from '../utils/calculations';

export default function Workouts() {
  const navigate = useNavigate();
  const { workouts, addWorkout, deleteWorkout, settings, updateSettings, latestHealth } =
    useFitness();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [customForm, setCustomForm] = useState({
    title: '',
    category: 'Strength Training',
    duration: 30,
    date: getTodayISO(),
    notes: '',
    exercises: [{ id: 'ce-1', name: 'Push-Ups', sets: 3, reps: 12, weight: 0 }],
  });

  const currentWeeklyGoal = (settings.workoutGoalMinutes || 45) * 5;
  const [weeklyGoalMinutes, setWeeklyGoalMinutes] = useState(currentWeeklyGoal);

  const filteredPlans = useMemo(() => {
    if (selectedCategory === 'All') return WORKOUT_PLANS;
    return WORKOUT_PLANS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const weeklyWorkouts = useMemo(
    () => workouts.filter((w) => isWithinLastDays(w.date, 7)),
    [workouts]
  );

  const weeklyStats = useMemo(() => {
    const totalMinutes = weeklyWorkouts.reduce((s, w) => s + Number(w.duration || 0), 0);
    const totalCalories = weeklyWorkouts.reduce((s, w) => s + Number(w.calories || 0), 0);
    return {
      count: weeklyWorkouts.length,
      totalMinutes,
      totalCalories,
    };
  }, [weeklyWorkouts]);

  const weeklyChartData = useMemo(() => {
    return getDateRange(7).map((d) => {
      const dayWorkouts = workouts.filter((w) => w.date === d);
      return {
        day: formatShortDay(d),
        minutes: dayWorkouts.reduce((s, w) => s + Number(w.duration || 0), 0),
        calories: dayWorkouts.reduce((s, w) => s + Number(w.calories || 0), 0),
      };
    });
  }, [workouts]);

  const addCustomExerciseRow = () => {
    setCustomForm((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        { id: `ce-${Date.now()}`, name: '', sets: 3, reps: 10, weight: 0 },
      ],
    }));
  };

  const updateCustomExercise = (idx, field, value) => {
    setCustomForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) => (i === idx ? { ...ex, [field]: value } : ex)),
    }));
  };

  const removeCustomExercise = (idx) => {
    setCustomForm((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== idx),
    }));
  };

  const handleCreateCustomWorkout = (e) => {
    e.preventDefault();
    const dur = Number(customForm.duration || 30);
    const estCalories = estimateWorkoutCalories(
      customForm.category,
      dur,
      latestHealth?.weight || 70
    );
    addWorkout({
      title: customForm.title.trim() || `${customForm.category} Session`,
      category: customForm.category,
      date: customForm.date || getTodayISO(),
      duration: dur,
      calories: estCalories,
      notes: customForm.notes,
      exercises: customForm.exercises
        .filter((ex) => ex.name.trim())
        .map((ex) => ({
          ...ex,
          sets: Number(ex.sets || 1),
          reps: Number(ex.reps || 1),
          weight: Number(ex.weight || 0),
        })),
    });
    setCustomModalOpen(false);
    setCustomForm({
      title: '',
      category: 'Strength Training',
      duration: 30,
      date: getTodayISO(),
      notes: '',
      exercises: [{ id: 'ce-1', name: 'Push-Ups', sets: 3, reps: 12, weight: 0 }],
    });
  };

  const sortedHistory = useMemo(
    () => [...workouts].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [workouts]
  );

  const weeklyGoalPct = calculatePercentage(weeklyStats.totalMinutes, currentWeeklyGoal);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Workout Plans &amp; Live Tracker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Start a guided workout timer, track sets/reps/weights, or log a custom session.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate('/workout/custom')}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
          >
            <Play className="h-4 w-4" />
            Quick Timer
          </button>
          <button
            type="button"
            onClick={() => setCustomModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
          >
            <Plus className="h-4 w-4" />
            Log Custom Workout
          </button>
        </div>
      </div>

      {/* Weekly Workout Stats & Goal */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500">Sessions (7 Days)</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {weeklyStats.count}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500">Total Duration</p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {weeklyStats.totalMinutes} min
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold text-slate-500">Est. Calories Burned</p>
          <p className="mt-2 font-display text-2xl font-bold text-orange-600 dark:text-orange-400">
            {weeklyStats.totalCalories} kcal
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Target className="h-3.5 w-3.5 text-emerald-500" />
              Weekly Goal
            </span>
            <button
              type="button"
              onClick={() => {
                setWeeklyGoalMinutes(currentWeeklyGoal);
                setGoalModalOpen(true);
              }}
              className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Edit
            </button>
          </div>
          <p className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
            {weeklyStats.totalMinutes} / {currentWeeklyGoal} min
          </p>
          <ProgressBar value={weeklyGoalPct} color="emerald" height="h-2" className="mt-2" />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {['All', ...WORKOUT_CATEGORIES].map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-emerald-500 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Predefined Workout Plans */}
      <div>
        <h3 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-white">
          Guided Workout Plans
        </h3>
        {filteredPlans.length === 0 ? (
          <EmptyState
            icon={Dumbbell}
            title={`No predefined plan for "${selectedCategory}"`}
            description="Try selecting All or start a live custom workout timer for this category."
            actionLabel="Start Custom Timer"
            onAction={() => navigate(`/workout/custom?category=${encodeURIComponent(selectedCategory)}`)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredPlans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {plan.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {plan.difficulty}
                    </span>
                  </div>
                  <h4 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {plan.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {plan.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-emerald-500" />
                      {plan.duration} min
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5 text-orange-500" />
                      ~{plan.estimatedCalories} kcal
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />
                      {plan.exercises.length} exercises
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/workout/${plan.id}`)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 dark:bg-emerald-500 dark:hover:bg-emerald-600"
                >
                  <Play className="h-4 w-4" />
                  Start Workout
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chart + Workout History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard title="Weekly Workout Minutes" subtitle="Duration logged over past 7 days">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="minutes" name="Minutes" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">
            Workout History ({sortedHistory.length})
          </h3>
          {sortedHistory.length === 0 ? (
            <EmptyState
              icon={Dumbbell}
              title="No completed workouts yet"
              description="Choose a workout plan above or start a custom session to record your first workout."
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedHistory.map((wk) => (
                <div
                  key={wk.id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {wk.title}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {wk.category}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatDateDisplay(wk.date)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {(wk.exercises || []).length} exercises
                      {wk.notes ? ` • ${wk.notes}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right text-xs">
                      <p className="font-bold text-slate-900 dark:text-white">{wk.duration} min</p>
                      <p className="text-orange-600 dark:text-orange-400">~{wk.calories} kcal</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(wk)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                      aria-label="Delete workout"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Custom Workout Modal */}
      <Modal
        isOpen={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        title="Log Custom Workout"
        subtitle="Record exercises with sets, reps, and weights."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateCustomWorkout} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Workout Name
              </label>
              <input
                type="text"
                value={customForm.title}
                onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })}
                placeholder="Upper Body Push Day"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                value={customForm.category}
                onChange={(e) => setCustomForm({ ...customForm, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {WORKOUT_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={1}
                value={customForm.duration}
                onChange={(e) => setCustomForm({ ...customForm, duration: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Date
              </label>
              <input
                type="date"
                value={customForm.date}
                onChange={(e) => setCustomForm({ ...customForm, date: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Exercises (Sets / Reps / Weight kg)
              </label>
              <button
                type="button"
                onClick={addCustomExerciseRow}
                className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                + Add Exercise
              </button>
            </div>
            <div className="space-y-2">
              {customForm.exercises.map((ex, idx) => (
                <div key={ex.id} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="Exercise name"
                    value={ex.name}
                    onChange={(e) => updateCustomExercise(idx, 'name', e.target.value)}
                    className="col-span-5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Sets"
                    value={ex.sets}
                    onChange={(e) => updateCustomExercise(idx, 'sets', e.target.value)}
                    className="col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="number"
                    min={1}
                    placeholder="Reps"
                    value={ex.reps}
                    onChange={(e) => updateCustomExercise(idx, 'reps', e.target.value)}
                    className="col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="kg"
                    value={ex.weight}
                    onChange={(e) => updateCustomExercise(idx, 'weight', e.target.value)}
                    className="col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => removeCustomExercise(idx)}
                    className="col-span-1 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500"
                    aria-label="Remove row"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCustomModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              Save Workout
            </button>
          </div>
        </form>
      </Modal>

      {/* Weekly Workout Goal Modal */}
      <Modal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title="Personal Workout Goal"
        subtitle="Set your weekly workout minutes target."
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Weekly Workout Target (minutes)
            </label>
            <input
              type="number"
              min={30}
              max={1500}
              value={weeklyGoalMinutes}
              onChange={(e) => setWeeklyGoalMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              updateSettings({ workoutGoalMinutes: Math.max(10, Math.round(weeklyGoalMinutes / 5)) });
              setGoalModalOpen(false);
            }}
            className="w-full rounded-xl bg-emerald-500 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
          >
            Save Goal
          </button>
        </div>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteWorkout(deleteTarget.id)}
        title="Delete Workout"
        message={`Delete "${deleteTarget?.title}" from your workout history?`}
        confirmText="Delete"
      />
    </div>
  );
}
