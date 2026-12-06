import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  Flame,
  Clock,
} from 'lucide-react';
import { WORKOUT_PLANS, WORKOUT_CATEGORIES } from '../data/workoutPlans';
import { useFitness } from '../context/FitnessContext';
import { formatTimerSeconds, getTodayISO } from '../utils/dateUtils';
import { estimateWorkoutCalories } from '../utils/calculations';
import { Modal } from '../components/common/Modal';

export default function WorkoutDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addWorkout, latestHealth } = useFitness();

  const plan = WORKOUT_PLANS.find((p) => p.id === id);
  const initialCategory = searchParams.get('category') || plan?.category || 'Strength Training';

  const [title, setTitle] = useState(plan?.title || 'Custom Live Workout');
  const [category, setCategory] = useState(initialCategory);
  const [exercises, setExercises] = useState(() =>
    plan
      ? plan.exercises.map((ex) => ({ ...ex, done: false }))
      : [
          { id: 'cust-1', name: 'Warmup Mobility', sets: 2, reps: 10, weight: 0, done: false },
          { id: 'cust-2', name: 'Bodyweight Squats', sets: 3, reps: 15, weight: 0, done: false },
        ]
  );
  const [notes, setNotes] = useState('');

  // Timer state
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Add/Edit exercise modal
  const [exModalOpen, setExModalOpen] = useState(false);
  const [editingEx, setEditingEx] = useState(null);
  const [exForm, setExForm] = useState({ name: '', sets: 3, reps: 12, weight: 0 });

  useEffect(() => {
    if (!isRunning) return undefined;
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const elapsedMinutes = Math.max(1, Math.round(secondsElapsed / 60));
  const liveCalories = estimateWorkoutCalories(
    category,
    secondsElapsed > 0 ? secondsElapsed / 60 : plan?.duration || 15,
    latestHealth?.weight || 70
  );

  const handleStart = () => {
    setHasStarted(true);
    setIsRunning(true);
  };

  const handlePause = () => setIsRunning(false);
  const handleResume = () => setIsRunning(true);
  const handleReset = () => {
    setIsRunning(false);
    setHasStarted(false);
    setSecondsElapsed(0);
  };

  const handleFinish = () => {
    setIsRunning(false);
    const finalMinutes = secondsElapsed >= 30 ? Math.max(1, Math.round(secondsElapsed / 60)) : plan?.duration || 20;
    const finalCalories = estimateWorkoutCalories(category, finalMinutes, latestHealth?.weight || 70);

    addWorkout({
      planId: plan?.id || null,
      title,
      category,
      date: getTodayISO(),
      duration: finalMinutes,
      calories: finalCalories,
      exercises: exercises.map(({ id: exId, name, sets, reps, weight }) => ({
        id: exId,
        name,
        sets: Number(sets),
        reps: Number(reps),
        weight: Number(weight),
      })),
      notes: notes.trim(),
    });
    navigate('/workouts');
  };

  const toggleExerciseDone = (exId) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === exId ? { ...ex, done: !ex.done } : ex))
    );
  };

  const openAddExercise = () => {
    setEditingEx(null);
    setExForm({ name: '', sets: 3, reps: 12, weight: 0 });
    setExModalOpen(true);
  };

  const openEditExercise = (ex) => {
    setEditingEx(ex);
    setExForm({ name: ex.name, sets: ex.sets, reps: ex.reps, weight: ex.weight });
    setExModalOpen(true);
  };

  const handleSaveExercise = (e) => {
    e.preventDefault();
    if (!exForm.name.trim()) return;
    if (editingEx) {
      setExercises((prev) =>
        prev.map((ex) =>
          ex.id === editingEx.id
            ? {
                ...ex,
                name: exForm.name.trim(),
                sets: Number(exForm.sets || 1),
                reps: Number(exForm.reps || 1),
                weight: Number(exForm.weight || 0),
              }
            : ex
        )
      );
    } else {
      setExercises((prev) => [
        ...prev,
        {
          id: `ex-${Date.now()}`,
          name: exForm.name.trim(),
          sets: Number(exForm.sets || 1),
          reps: Number(exForm.reps || 1),
          weight: Number(exForm.weight || 0),
          done: false,
        },
      ]);
    }
    setExModalOpen(false);
  };

  const deleteExercise = (exId) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== exId));
  };

  const completedCount = exercises.filter((e) => e.done).length;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/workouts')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Workouts
      </button>

      {/* Top Live Timer Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 to-emerald-950 p-6 text-white shadow-md dark:border-slate-800">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 outline-none"
              >
                {WORKOUT_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c}
                  </option>
                ))}
              </select>
              <span className="text-xs text-slate-300">
                {completedCount} / {exercises.length} exercises checked
              </span>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-transparent font-display text-2xl font-extrabold text-white outline-none sm:text-3xl"
            />
            {plan && <p className="max-w-2xl text-xs text-slate-300">{plan.description}</p>}
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-6 py-4 text-center backdrop-blur-xs">
              <p className="text-[11px] font-semibold tracking-wider text-emerald-300 uppercase">
                Workout Timer
              </p>
              <p className="mt-1 font-mono text-4xl font-extrabold tracking-tight">
                {formatTimerSeconds(secondsElapsed)}
              </p>
              <div className="mt-2 flex items-center justify-center gap-3 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {elapsedMinutes} min
                </span>
                <span className="inline-flex items-center gap-1 text-orange-300">
                  <Flame className="h-3.5 w-3.5" />
                  ~{liveCalories} kcal
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {!hasStarted && (
                <button
                  type="button"
                  onClick={handleStart}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
                >
                  <Play className="h-4 w-4" />
                  Start
                </button>
              )}
              {hasStarted && isRunning && (
                <button
                  type="button"
                  onClick={handlePause}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-400"
                >
                  <Pause className="h-4 w-4" />
                  Pause
                </button>
              )}
              {hasStarted && !isRunning && (
                <button
                  type="button"
                  onClick={handleResume}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400"
                >
                  <Play className="h-4 w-4" />
                  Resume
                </button>
              )}
              {hasStarted && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3.5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                  title="Reset timer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-emerald-50"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Finish Workout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Exercises Section */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Exercises ({exercises.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Check off completed sets or customize sets, reps, and weights.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddExercise}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
          >
            <Plus className="h-4 w-4" />
            Add Exercise
          </button>
        </div>

        <div className="space-y-2.5">
          {exercises.map((ex) => (
            <div
              key={ex.id}
              className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 transition sm:flex-row sm:items-center ${
                ex.done
                  ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-950/30'
                  : 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/40'
              }`}
            >
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={Boolean(ex.done)}
                  onChange={() => toggleExerciseDone(ex.id)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                />
                <span
                  className={`text-sm font-semibold ${
                    ex.done
                      ? 'text-emerald-800 line-through dark:text-emerald-300'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {ex.name}
                </span>
              </label>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className="rounded-lg bg-white px-2.5 py-1 shadow-2xs dark:bg-slate-900">
                    {ex.sets} sets
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 shadow-2xs dark:bg-slate-900">
                    {ex.reps} reps
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 shadow-2xs dark:bg-slate-900">
                    {ex.weight} kg
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditExercise(ex)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800"
                    aria-label="Edit exercise"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteExercise(ex.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    aria-label="Delete exercise"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5">
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Session Notes
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="How did the session feel? Any PRs or adjustments..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      {/* Add/Edit Exercise Modal */}
      <Modal
        isOpen={exModalOpen}
        onClose={() => setExModalOpen(false)}
        title={editingEx ? 'Edit Exercise' : 'Add Exercise'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveExercise} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Exercise Name
            </label>
            <input
              type="text"
              value={exForm.name}
              onChange={(e) => setExForm({ ...exForm, name: e.target.value })}
              placeholder="e.g. Dumbbell Lunges"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Sets
              </label>
              <input
                type="number"
                min={1}
                value={exForm.sets}
                onChange={(e) => setExForm({ ...exForm, sets: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reps
              </label>
              <input
                type="number"
                min={1}
                value={exForm.reps}
                onChange={(e) => setExForm({ ...exForm, reps: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Weight (kg)
              </label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={exForm.weight}
                onChange={(e) => setExForm({ ...exForm, weight: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setExModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              Save
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
