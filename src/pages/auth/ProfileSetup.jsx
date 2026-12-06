import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFitness } from '../../context/FitnessContext';
import { getTodayISO } from '../../utils/dateUtils';

const FITNESS_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const FITNESS_GOALS = [
  'Weight Loss',
  'Muscle Gain',
  'Lean Muscle & Endurance',
  'General Wellness',
  'Athletic Performance',
];

export default function ProfileSetup() {
  const { profile, completeProfileSetup } = useAuth();
  const { addHealthMetric, addToast } = useFitness();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: profile?.fullName || '',
    age: profile?.age || 25,
    gender: profile?.gender || 'Prefer not to say',
    height: profile?.height || 172,
    weight: profile?.weight || 70,
    targetWeight: profile?.targetWeight || 67,
    fitnessLevel: profile?.fitnessLevel || 'Beginner',
    fitnessGoal: profile?.fitnessGoal || 'General Wellness',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericWeight = Number(form.weight);
    const numericHeight = Number(form.height);

    completeProfileSetup({
      ...form,
      age: Number(form.age),
      height: numericHeight,
      weight: numericWeight,
      targetWeight: Number(form.targetWeight),
    });

    if (numericWeight > 0 && numericHeight > 0) {
      addHealthMetric({
        date: getTodayISO(),
        weight: numericWeight,
        height: numericHeight,
        notes: 'Initial profile setup baseline',
      });
    }

    addToast('Profile setup complete! Welcome to FitTrack Pro.', 'success');
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-6">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          Step 2 of 2 • Personalize Targets
        </div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Set up your profile
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Tailor your baseline metrics and fitness objectives. You can edit these anytime.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Age
            </label>
            <input
              type="number"
              min={12}
              max={100}
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Gender (Optional)
            </label>
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option>Prefer not to say</option>
              <option>Male</option>
              <option>Female</option>
              <option>Non-binary</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Height (cm)
            </label>
            <input
              type="number"
              min={100}
              max={240}
              value={form.height}
              onChange={(e) => setForm({ ...form, height: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Current Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              min={30}
              max={250}
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Fitness Level
            </label>
            <select
              value={form.fitnessLevel}
              onChange={(e) => setForm({ ...form, fitnessLevel: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {FITNESS_LEVELS.map((lvl) => (
                <option key={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Primary Goal
            </label>
            <select
              value={form.fitnessGoal}
              onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {FITNESS_GOALS.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-500/25 transition hover:bg-emerald-600"
        >
          <Check className="h-4 w-4" />
          <span>Complete Setup &amp; Go to Dashboard</span>
        </button>
      </form>
    </div>
  );
}
