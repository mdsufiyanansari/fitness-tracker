import React, { useState } from 'react';
import { Camera, Save, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import { calculateBMI, formatHeightDisplay, formatWeightDisplay } from '../utils/calculations';

export default function Profile() {
  const { profile, updateProfile } = useAuth();
  const { addToast, settings, streak, badges } = useFitness();

  const [form, setForm] = useState({
    fullName: profile?.fullName || '',
    email: profile?.email || '',
    age: profile?.age || 25,
    gender: profile?.gender || 'Prefer not to say',
    height: profile?.height || 175,
    weight: profile?.weight || 72,
    targetWeight: profile?.targetWeight || 69,
    fitnessLevel: profile?.fitnessLevel || 'Intermediate',
    fitnessGoal: profile?.fitnessGoal || 'Lean Muscle & Endurance',
    avatarUrl: profile?.avatarUrl || '',
  });

  const bmiInfo = calculateBMI(form.weight, form.height);

  const initials = (form.fullName || 'A')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      addToast('Please choose an image smaller than 1 MB for LocalStorage.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, avatarUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile({
      ...form,
      age: Number(form.age),
      height: Number(form.height),
      weight: Number(form.weight),
      targetWeight: Number(form.targetWeight),
    });
    addToast('Profile updated successfully', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          My Fitness Profile
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your personal details, body baseline, and fitness objectives.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Summary Sidebar Card */}
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="relative mx-auto w-fit">
            {form.avatarUrl ? (
              <img
                src={form.avatarUrl}
                alt={form.fullName}
                className="h-24 w-24 rounded-full object-cover ring-4 ring-emerald-500/20"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 font-display text-2xl font-extrabold text-white">
                {initials}
              </div>
            )}
            <label className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-white shadow-md hover:bg-emerald-600">
              <Camera className="h-4 w-4" />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {form.fullName}
            </h3>
            <p className="text-xs text-slate-500">{form.email}</p>
            <span className="mt-2 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              {form.fitnessLevel} • {form.fitnessGoal}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
            <div>
              <p className="text-slate-500">Weight</p>
              <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                {formatWeightDisplay(form.weight, settings.weightUnit)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Height</p>
              <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                {formatHeightDisplay(form.height, settings.heightUnit)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">BMI</p>
              <p className="mt-0.5 font-bold text-emerald-600 dark:text-emerald-400">
                {bmiInfo.bmi}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-left text-xs dark:bg-slate-800/60">
            <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
              <Award className="h-4 w-4 text-emerald-500" />
              <span>
                {badges.filter((b) => b.unlocked).length} Badges Unlocked • {streak}-day streak
              </span>
            </div>
          </div>
        </div>

        {/* Editable Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Gender (Optional)
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min={30}
                max={250}
                value={form.targetWeight}
                onChange={(e) => setForm({ ...form, targetWeight: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Fitness Level
              </label>
              <select
                value={form.fitnessLevel}
                onChange={(e) => setForm({ ...form, fitnessLevel: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Fitness Goal
              </label>
              <input
                type="text"
                value={form.fitnessGoal}
                onChange={(e) => setForm({ ...form, fitnessGoal: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              <Save className="h-4 w-4" />
              Save Profile Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
