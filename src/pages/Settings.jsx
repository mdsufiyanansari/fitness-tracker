import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Bell,
  Download,
  RotateCcw,
  Trash2,
  LogOut,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { exportFitnessDataCSV } from '../utils/exportUtils';

export default function Settings() {
  const { isDark, setTheme } = useTheme();
  const { changePassword, logout } = useAuth();
  const {
    settings,
    updateSettings,
    resetDemoData,
    clearAllFitnessData,
    activities,
    workouts,
    nutrition,
    water,
    sleep,
    health,
    goals,
    addToast,
  } = useFitness();

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwError, setPwError] = useState('');
  const [confirmResetDemo, setConfirmResetDemo] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [targetDraft, setTargetDraft] = useState(null);

  const displayedTargets = targetDraft ?? {
    stepGoal: settings.stepGoal,
    waterGoalMl: settings.waterGoalMl,
    sleepGoalHours: settings.sleepGoalHours,
    calorieIntakeGoal: settings.calorieIntakeGoal,
  };

  const handleSaveTargets = (e) => {
    e.preventDefault();
    updateSettings({
      stepGoal: Math.max(1000, Number(displayedTargets.stepGoal) || 10000),
      waterGoalMl: Math.max(500, Number(displayedTargets.waterGoalMl) || 3000),
      sleepGoalHours: Math.max(4, Number(displayedTargets.sleepGoalHours) || 8),
      calorieIntakeGoal: Math.max(800, Number(displayedTargets.calorieIntakeGoal) || 2200),
    });
    setTargetDraft(null);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPwError('');
    if (pwForm.newPassword.length < 6) {
      setPwError('New password must be at least 6 characters.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New passwords do not match.');
      return;
    }
    const res = changePassword({
      currentPassword: pwForm.currentPassword,
      newPassword: pwForm.newPassword,
    });
    if (!res.ok) {
      setPwError(res.error);
      return;
    }
    setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    addToast('Local demo password updated', 'success');
  };

  const toggleNotifPref = (key) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Application Settings
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure appearance, measurement units, daily targets, and local browser data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Theme & Units */}
        <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Appearance &amp; Units
          </h3>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Color Theme
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
                  !isDark
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Sun className="h-4 w-4" />
                Light Mode
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition ${
                  isDark
                    ? 'border-emerald-500 bg-emerald-950/50 text-emerald-300'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Moon className="h-4 w-4" />
                Dark Mode
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Weight Unit
              </label>
              <select
                value={settings.weightUnit || 'kg'}
                onChange={(e) => updateSettings({ weightUnit: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="kg">Kilograms (KG)</option>
                <option value="lbs">Pounds (LBS)</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Height Unit
              </label>
              <select
                value={settings.heightUnit || 'cm'}
                onChange={(e) => updateSettings({ heightUnit: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="cm">Centimeters (CM)</option>
                <option value="ft">Feet / Inches (FT)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Daily Targets */}
        <form
          onSubmit={handleSaveTargets}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Daily Goal Targets
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Steps Goal
              </label>
              <input
                type="number"
                min={1000}
                value={displayedTargets.stepGoal}
                onChange={(e) =>
                  setTargetDraft({ ...displayedTargets, stepGoal: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Water Goal (ml)
              </label>
              <input
                type="number"
                step={250}
                min={500}
                value={displayedTargets.waterGoalMl}
                onChange={(e) =>
                  setTargetDraft({ ...displayedTargets, waterGoalMl: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Sleep Goal (hours)
              </label>
              <input
                type="number"
                step="0.5"
                min={4}
                max={12}
                value={displayedTargets.sleepGoalHours}
                onChange={(e) =>
                  setTargetDraft({ ...displayedTargets, sleepGoalHours: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Daily Calorie Intake Goal
              </label>
              <input
                type="number"
                step={50}
                min={800}
                value={displayedTargets.calorieIntakeGoal}
                onChange={(e) =>
                  setTargetDraft({ ...displayedTargets, calorieIntakeGoal: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-500 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            Save Daily Targets
          </button>
        </form>

        {/* Notification Preferences */}
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-emerald-500" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Notification Preferences
            </h3>
          </div>
          <div className="space-y-2.5">
            {[
              { key: 'stepReminders', label: 'Daily step goal reminders' },
              { key: 'waterReminders', label: 'Water intake reminders' },
              { key: 'workoutReminders', label: 'Workout schedule reminders' },
              { key: 'sleepReminders', label: 'Sleep wind-down reminders' },
              { key: 'goalAlerts', label: 'Goal completion & achievement badges' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 p-3 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
              >
                <span className="text-sm text-slate-700 dark:text-slate-200">{item.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings.notifications?.[item.key])}
                  onChange={() => toggleNotifPref(item.key)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Change Password (Local Demo) */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-500" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Change Password (Local Demo)
            </h3>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Simulated locally in browser LocalStorage. Not production-grade security.
            </span>
          </div>

          {pwError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {pwError}
            </p>
          )}

          <input
            type="password"
            placeholder="Current password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            required
          />
          <input
            type="password"
            placeholder="New password (min 6 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            required
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            required
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 py-2 text-sm font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-500"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Data Management & Session */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">
          Data Management &amp; Account
        </h3>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              exportFitnessDataCSV({
                activities,
                workouts,
                nutrition,
                water,
                sleep,
                health,
                goals,
              });
              addToast('Exported CSV successfully', 'success');
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4 text-emerald-500" />
            Export All Data (CSV)
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetDemo(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
            Clear All App Data
          </button>

          <button
            type="button"
            onClick={logout}
            className="ml-auto inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={confirmResetDemo}
        onClose={() => setConfirmResetDemo(false)}
        onConfirm={resetDemoData}
        title="Restore Demo Dataset"
        message="This will replace your current fitness logs with fresh realistic demo records. Continue?"
        confirmText="Restore Demo Data"
        variant="primary"
      />

      <ConfirmationDialog
        isOpen={confirmClearAll}
        onClose={() => setConfirmClearAll(false)}
        onConfirm={clearAllFitnessData}
        title="Clear All Application Data"
        message="This will erase all activities, workouts, nutrition, water, sleep, health records, and goals from LocalStorage."
        confirmText="Erase Everything"
      />
    </div>
  );
}
