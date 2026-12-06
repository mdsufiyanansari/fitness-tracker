import React, { useMemo, useState } from 'react';
import {
  HeartPulse,
  Scale,
  Ruler,
  Plus,
  Pencil,
  Trash2,
  Info,
  Target,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import { ChartCard } from '../components/charts/ChartCard';
import { Modal } from '../components/common/Modal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ProgressBar } from '../components/common/ProgressBar';
import {
  calculateBMI,
  formatHeightDisplay,
  formatWeightDisplay,
} from '../utils/calculations';
import { formatDateDisplay, getTodayISO } from '../utils/dateUtils';

export default function HealthMetrics() {
  const { profile, updateProfile } = useAuth();
  const {
    health,
    latestHealth,
    addHealthMetric,
    updateHealthMetric,
    deleteHealthMetric,
    settings,
    addToast,
  } = useFitness();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    date: getTodayISO(),
    weight: latestHealth?.weight || profile?.weight || 72,
    height: latestHealth?.height || profile?.height || 175,
    heartRate: latestHealth?.heartRate || '',
    bloodPressure: latestHealth?.bloodPressure || '',
    bodyFat: latestHealth?.bodyFat || '',
    notes: '',
  });

  const weightUnit = settings.weightUnit || 'kg';
  const heightUnit = settings.heightUnit || 'cm';

  const currentWeight = Number(latestHealth?.weight || profile?.weight || 72);
  const currentHeight = Number(latestHealth?.height || profile?.height || 175);
  const targetWeight = Number(profile?.targetWeight || 69);
  const [targetWeightDraft, setTargetWeightDraft] = useState(null);
  const displayedTargetWeight = targetWeightDraft ?? String(targetWeight);

  const bmiInfo = useMemo(
    () => calculateBMI(currentWeight, currentHeight),
    [currentWeight, currentHeight]
  );

  const sortedRecords = useMemo(
    () => [...health].sort((a, b) => (a.date < b.date ? 1 : -1)),
    [health]
  );

  const weightChartData = useMemo(() => {
    return [...health]
      .sort((a, b) => (a.date > b.date ? 1 : -1))
      .map((item) => ({
        date: formatDateDisplay(item.date, { month: 'short', day: 'numeric' }),
        weight: Number(item.weight || 0),
      }));
  }, [health]);

  // Weight goal progress
  const startWeight = weightChartData.length > 0 ? weightChartData[0].weight : currentWeight;
  const totalDiff = Math.abs(startWeight - targetWeight);
  const coveredDiff = Math.abs(startWeight - currentWeight);
  const weightGoalPct =
    totalDiff === 0
      ? 100
      : Math.min(100, Math.round((coveredDiff / totalDiff) * 100));

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      date: getTodayISO(),
      weight: currentWeight,
      height: currentHeight,
      heartRate: latestHealth?.heartRate || '',
      bloodPressure: latestHealth?.bloodPressure || '',
      bodyFat: latestHealth?.bodyFat || '',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      date: item.date,
      weight: item.weight,
      height: item.height || currentHeight,
      heartRate: item.heartRate || '',
      bloodPressure: item.bloodPressure || '',
      bodyFat: item.bodyFat || '',
      notes: item.notes || '',
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const payload = {
      date: form.date || getTodayISO(),
      weight: Number(form.weight),
      height: Number(form.height),
      heartRate: form.heartRate ? Number(form.heartRate) : '',
      bloodPressure: form.bloodPressure.trim(),
      bodyFat: form.bodyFat ? Number(form.bodyFat) : '',
      notes: form.notes.trim(),
    };

    if (editingItem) {
      updateHealthMetric(editingItem.id, payload);
    } else {
      addHealthMetric(payload);
    }

    updateProfile({ weight: payload.weight, height: payload.height });
    setModalOpen(false);
  };

  const bmiToneClasses =
    bmiInfo.tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
      : bmiInfo.tone === 'amber'
      ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Body &amp; Health Metrics
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track weight, height, screening BMI, and manual wellness measurements.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
        >
          <Plus className="h-4 w-4" />
          Add Measurement
        </button>
      </div>

      {/* Medical / Screening Disclaimers */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p>
          <strong>Screening &amp; Demo Notice:</strong> BMI is a general screening calculation from
          height and weight—not a clinical diagnosis. Heart rate, blood pressure, and body fat
          entries shown here are manually entered or simulated demo figures, not real medical device
          readings.
        </p>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Current Weight</span>
            <Scale className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {formatWeightDisplay(currentWeight, weightUnit)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Goal: {formatWeightDisplay(targetWeight, weightUnit)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Height</span>
            <Ruler className="h-4 w-4 text-sky-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {formatHeightDisplay(currentHeight, heightUnit)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Used for screening BMI</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              BMI (Screening)
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${bmiToneClasses}`}>
              {bmiInfo.category}
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {bmiInfo.bmi || '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">General screening index only</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Manual / Demo Vitals
            </span>
            <HeartPulse className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
            {latestHealth?.heartRate ? `${latestHealth.heartRate} bpm` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            BP: {latestHealth?.bloodPressure || '—'} • BF: {latestHealth?.bodyFat || '—'}%
          </p>
        </div>
      </div>

      {/* Weight Chart + Goal Progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          title="Weight Progress (kg)"
          subtitle="Historical body weight trend vs target"
          className="lg:col-span-2"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip formatter={(v) => `${v} kg`} />
                <ReferenceLine y={targetWeight} stroke="#10b981" strokeDasharray="4 4" />
                <Line
                  type="monotone"
                  dataKey="weight"
                  name="Weight (kg)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div>
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-emerald-500" />
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Weight Goal Progress
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Tracking from {formatWeightDisplay(startWeight, weightUnit)} toward{' '}
              {formatWeightDisplay(targetWeight, weightUnit)}.
            </p>

            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs font-semibold">
                <span>Progress</span>
                <span>{weightGoalPct}%</span>
              </div>
              <ProgressBar value={weightGoalPct} color="emerald" height="h-3" />
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(displayedTargetWeight);
              if (parsed >= 30 && parsed <= 250) {
                updateProfile({ targetWeight: parsed });
                setTargetWeightDraft(null);
                addToast('Target weight updated', 'success');
              }
            }}
            className="mt-6"
          >
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Update Target Weight (kg)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.5"
                min={30}
                max={250}
                value={displayedTargetWeight}
                onChange={(e) => setTargetWeightDraft(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Historical Records */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h3 className="mb-4 font-display text-base font-bold text-slate-900 dark:text-white">
          Measurement History ({sortedRecords.length})
        </h3>
        {sortedRecords.length === 0 ? (
          <EmptyState
            icon={HeartPulse}
            title="No health records yet"
            description="Add a weight or body measurement to start building your progress chart."
            actionLabel="Add Measurement"
            onAction={openAddModal}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase dark:border-slate-800">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Weight</th>
                  <th className="py-2.5 pr-4">BMI (Screen)</th>
                  <th className="py-2.5 pr-4">HR (Manual)</th>
                  <th className="py-2.5 pr-4">BP (Manual)</th>
                  <th className="py-2.5 pr-4">Body Fat %</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedRecords.map((rec) => {
                  const rowBmi = calculateBMI(rec.weight, rec.height || currentHeight);
                  return (
                    <tr key={rec.id}>
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                        {formatDateDisplay(rec.date)}
                      </td>
                      <td className="py-3 pr-4 font-semibold">
                        {formatWeightDisplay(rec.weight, weightUnit)}
                      </td>
                      <td className="py-3 pr-4">
                        {rowBmi.bmi} ({rowBmi.category})
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                        {rec.heartRate ? `${rec.heartRate} bpm` : '—'}
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                        {rec.bloodPressure || '—'}
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                        {rec.bodyFat ? `${rec.bodyFat}%` : '—'}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(rec)}
                          className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700"
                          aria-label="Edit measurement"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(rec)}
                          className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600"
                          aria-label="Delete measurement"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Measurement' : 'Add Health Measurement'}
        subtitle="Manual entries are stored locally in your browser."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                min={25}
                max={300}
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Resting Heart Rate (bpm, optional)
              </label>
              <input
                type="number"
                min={35}
                max={200}
                value={form.heartRate}
                onChange={(e) => setForm({ ...form, heartRate: e.target.value })}
                placeholder="e.g. 66"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Blood Pressure (optional manual)
              </label>
              <input
                type="text"
                value={form.bloodPressure}
                onChange={(e) => setForm({ ...form, bloodPressure: e.target.value })}
                placeholder="e.g. 118/76"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Body Fat % (optional manual)
              </label>
              <input
                type="number"
                step="0.1"
                min={3}
                max={60}
                value={form.bodyFat}
                onChange={(e) => setForm({ ...form, bodyFat: e.target.value })}
                placeholder="e.g. 17.5"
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
              {editingItem ? 'Update' : 'Save Measurement'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteHealthMetric(deleteTarget.id)}
        title="Delete Measurement"
        message={`Remove measurement from ${formatDateDisplay(deleteTarget?.date)}?`}
        confirmText="Delete"
      />
    </div>
  );
}
