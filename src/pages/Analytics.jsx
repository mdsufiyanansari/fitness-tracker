import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import { ChartCard } from '../components/charts/ChartCard';
import { DateFilter } from '../components/common/DateFilter';
import { exportFitnessDataCSV } from '../utils/exportUtils';
import {
  formatDateDisplay,
  getDateRange,
  isWithinLastDays,
} from '../utils/dateUtils';

const MACRO_COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6'];

export default function Analytics() {
  const {
    activities,
    workouts,
    nutrition,
    water,
    sleep,
    health,
    goals,
    summarizeDate,
    addToast,
  } = useFitness();

  const [rangeDays, setRangeDays] = useState(7);

  const dateSeries = useMemo(() => {
    const dates = getDateRange(rangeDays);
    return dates.map((d) => {
      const s = summarizeDate(d);
      return {
        date: d,
        label: formatDateDisplay(d, { month: 'short', day: 'numeric' }),
        steps: s.steps,
        calories: s.caloriesBurned,
        workoutMin: s.workoutMinutes,
        sleepHours: s.sleepHours,
        waterLiters: s.waterLiters,
      };
    });
  }, [rangeDays, summarizeDate]);

  const kpis = useMemo(() => {
    const totalSteps = dateSeries.reduce((s, d) => s + d.steps, 0);
    const totalCalories = dateSeries.reduce((s, d) => s + d.calories, 0);
    const totalWorkoutMins = dateSeries.reduce((s, d) => s + d.workoutMin, 0);
    const totalWorkoutHours = Number((totalWorkoutMins / 60).toFixed(1));

    const sleepEntries = sleep.filter((s) => isWithinLastDays(s.date, rangeDays));
    const avgSleep =
      sleepEntries.length > 0
        ? Number(
            (
              sleepEntries.reduce((s, x) => s + Number(x.duration || 0), 0) /
              sleepEntries.length
            ).toFixed(1)
          )
        : 0;

    const avgWater = Number(
      (dateSeries.reduce((s, d) => s + d.waterLiters, 0) / Math.max(1, dateSeries.length)).toFixed(
        2
      )
    );

    const periodWeights = health
      .filter((h) => isWithinLastDays(h.date, rangeDays))
      .sort((a, b) => (a.date > b.date ? 1 : -1));
    const weightChange =
      periodWeights.length >= 2
        ? Number(
            (
              periodWeights[periodWeights.length - 1].weight - periodWeights[0].weight
            ).toFixed(1)
          )
        : 0;

    return {
      totalSteps,
      totalCalories,
      totalWorkoutHours,
      avgSleep,
      avgWater,
      weightChange,
    };
  }, [dateSeries, sleep, health, rangeDays]);

  const weightChartData = useMemo(() => {
    return [...health]
      .filter((h) => isWithinLastDays(h.date, rangeDays))
      .sort((a, b) => (a.date > b.date ? 1 : -1))
      .map((h) => ({
        label: formatDateDisplay(h.date, { month: 'short', day: 'numeric' }),
        weight: Number(h.weight || 0),
      }));
  }, [health, rangeDays]);

  const macroPieData = useMemo(() => {
    const items = nutrition.filter((n) => isWithinLastDays(n.date, rangeDays));
    const sums = items.reduce(
      (acc, n) => ({
        protein: acc.protein + Number(n.protein || 0),
        carbs: acc.carbs + Number(n.carbs || 0),
        fat: acc.fat + Number(n.fat || 0),
        fiber: acc.fiber + Number(n.fiber || 0),
      }),
      { protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
    return [
      { name: 'Protein (g)', value: Math.round(sums.protein) },
      { name: 'Carbs (g)', value: Math.round(sums.carbs) },
      { name: 'Fat (g)', value: Math.round(sums.fat) },
      { name: 'Fiber (g)', value: Math.round(sums.fiber) },
    ].filter((d) => d.value > 0);
  }, [nutrition, rangeDays]);

  const handleExport = () => {
    exportFitnessDataCSV({ activities, workouts, nutrition, water, sleep, health, goals });
    addToast('Analytics & fitness records exported as CSV', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header & Range Selector */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Progress &amp; Analytics
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Comprehensive performance trends computed from your stored logs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <DateFilter value={rangeDays} onChange={setRangeDays} />
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-600 dark:bg-emerald-500"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Steps</p>
          <p className="mt-1.5 font-display text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {kpis.totalSteps.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Calories Burned</p>
          <p className="mt-1.5 font-display text-xl font-bold text-orange-600 dark:text-orange-400">
            {kpis.totalCalories.toLocaleString()} kcal
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Workout Hours</p>
          <p className="mt-1.5 font-display text-xl font-bold text-purple-600 dark:text-purple-400">
            {kpis.totalWorkoutHours} hrs
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Avg Sleep</p>
          <p className="mt-1.5 font-display text-xl font-bold text-indigo-600 dark:text-indigo-400">
            {kpis.avgSleep} hrs
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Avg Water</p>
          <p className="mt-1.5 font-display text-xl font-bold text-sky-600 dark:text-sky-400">
            {kpis.avgWater} L/day
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Weight Delta</p>
          <p className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-white">
            {kpis.weightChange > 0 ? `+${kpis.weightChange}` : kpis.weightChange} kg
          </p>
        </div>
      </div>

      {/* 6 Required Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard title="Steps Performance" subtitle={`Last ${rangeDays} days`}>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dateSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="steps" name="Steps" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Calories Burned (Estimated)" subtitle={`Last ${rangeDays} days`}>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dateSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="calories"
                  name="Est. Calories"
                  stroke="#f97316"
                  fill="#f97316"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Weight Progress" subtitle="Recorded body weight measurements">
          <div className="h-64 w-full">
            {weightChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No weight measurements in this period
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <YAxis domain={['dataMin - 2', 'dataMax + 2']} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <Tooltip formatter={(v) => `${v} kg`} />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    name="Weight (kg)"
                    stroke="#0ea5e9"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard title="Workout Activity (Minutes)" subtitle={`Last ${rangeDays} days`}>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dateSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="workoutMin" name="Workout Min" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Nutrition Breakdown (Estimates)" subtitle={`Macros logged in last ${rangeDays} days`}>
          <div className="h-64 w-full">
            {macroPieData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-slate-400">
                No nutrition logs in this period
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroPieData}
                    cx="50%"
                    cy="48%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {macroPieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={MACRO_COLORS[idx % MACRO_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard title="Sleep Duration" subtitle={`Last ${rangeDays} days`}>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dateSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis domain={[0, 12]} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip formatter={(v) => `${v} hrs`} />
                <Area
                  type="monotone"
                  dataKey="sleepHours"
                  name="Sleep (hrs)"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.22}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
