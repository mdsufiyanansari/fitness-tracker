import React, { useMemo, useState } from 'react';
import {
  Utensils,
  Plus,
  Search,
  Pencil,
  Trash2,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { useFitness } from '../context/FitnessContext';
import { FOOD_DATABASE, MEAL_CATEGORIES } from '../data/foodDatabase';
import { ChartCard } from '../components/charts/ChartCard';
import { ProgressBar } from '../components/common/ProgressBar';
import { Modal } from '../components/common/Modal';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { EmptyState } from '../components/common/EmptyState';
import { getTodayISO, formatDateDisplay } from '../utils/dateUtils';
import { calculatePercentage } from '../utils/calculations';

const MACRO_COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#8b5cf6'];

const EMPTY_FOOD_FORM = {
  name: '',
  meal: 'Breakfast',
  serving: '1 serving',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  fiber: '',
  date: getTodayISO(),
};

export default function Nutrition() {
  const { nutrition, addFoodLog, updateFoodLog, deleteFoodLog, settings } = useFitness();

  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [searchQuery, setSearchQuery] = useState('');
  const [mealFilter, setMealFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FOOD_FORM);

  const dayFoods = useMemo(() => {
    return nutrition.filter((item) => item.date === selectedDate);
  }, [nutrition, selectedDate]);

  const totals = useMemo(() => {
    return dayFoods.reduce(
      (acc, f) => ({
        calories: acc.calories + Number(f.calories || 0),
        protein: Number((acc.protein + Number(f.protein || 0)).toFixed(1)),
        carbs: Number((acc.carbs + Number(f.carbs || 0)).toFixed(1)),
        fat: Number((acc.fat + Number(f.fat || 0)).toFixed(1)),
        fiber: Number((acc.fiber + Number(f.fiber || 0)).toFixed(1)),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
  }, [dayFoods]);

  const calorieGoal = settings.calorieIntakeGoal || 2200;
  const remainingCalories = Math.max(0, calorieGoal - totals.calories);
  const caloriePct = calculatePercentage(totals.calories, calorieGoal);

  const macroChartData = [
    { name: 'Protein (g)', value: totals.protein },
    { name: 'Carbs (g)', value: totals.carbs },
    { name: 'Fat (g)', value: totals.fat },
    { name: 'Fiber (g)', value: totals.fiber },
  ].filter((d) => d.value > 0);

  const filteredDatabase = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FOOD_DATABASE.filter((item) => {
      if (mealFilter !== 'All' && item.defaultMeal !== mealFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, mealFilter]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({ ...EMPTY_FOOD_FORM, date: selectedDate });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      meal: item.meal,
      serving: item.serving || '1 serving',
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
      fiber: item.fiber || 0,
      date: item.date,
    });
    setModalOpen(true);
  };

  const handleSaveFood = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      meal: form.meal,
      serving: form.serving.trim() || '1 serving',
      calories: Number(form.calories || 0),
      protein: Number(form.protein || 0),
      carbs: Number(form.carbs || 0),
      fat: Number(form.fat || 0),
      fiber: Number(form.fiber || 0),
      date: form.date || selectedDate,
    };
    if (editingItem) {
      updateFoodLog(editingItem.id, payload);
    } else {
      addFoodLog(payload);
    }
    setModalOpen(false);
  };

  const handleQuickAddFromDB = (food, mealOverride) => {
    addFoodLog({
      date: selectedDate,
      meal: mealOverride || food.defaultMeal,
      name: food.name,
      serving: food.serving,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      fiber: food.fiber,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Diet &amp; Nutrition Tracker
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track daily meals, macros, and Indian &amp; everyday staple foods.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          />
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
          >
            <Plus className="h-4 w-4" />
            Add Custom Food
          </button>
        </div>
      </div>

      {/* Estimate Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
        <p>
          <strong>Note:</strong> Nutrition figures shown below are general portion estimates for
          fitness tracking, not medically or laboratory-verified measurements.
        </p>
      </div>

      {/* Calorie & Macro Overview */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Calorie Balance ({formatDateDisplay(selectedDate)})
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                  {totals.calories.toLocaleString()}
                </span>
                <span className="text-sm text-slate-500">
                  / {calorieGoal.toLocaleString()} est. kcal
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Remaining</p>
              <p className="font-display text-xl font-bold text-emerald-600 dark:text-emerald-400">
                {remainingCalories.toLocaleString()} kcal
              </p>
            </div>
          </div>

          <ProgressBar value={caloriePct} color="emerald" height="h-3" className="mt-4" />

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/40">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Protein</p>
              <p className="mt-1 font-display text-lg font-bold text-emerald-700 dark:text-emerald-300">
                {totals.protein}g
              </p>
            </div>
            <div className="rounded-xl bg-sky-50/70 p-3 dark:bg-sky-950/40">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Carbs</p>
              <p className="mt-1 font-display text-lg font-bold text-sky-700 dark:text-sky-300">
                {totals.carbs}g
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/70 p-3 dark:bg-amber-950/40">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Fat</p>
              <p className="mt-1 font-display text-lg font-bold text-amber-700 dark:text-amber-300">
                {totals.fat}g
              </p>
            </div>
            <div className="rounded-xl bg-purple-50/70 p-3 dark:bg-purple-950/40">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Fiber</p>
              <p className="mt-1 font-display text-lg font-bold text-purple-700 dark:text-purple-300">
                {totals.fiber}g
              </p>
            </div>
          </div>
        </div>

        <ChartCard title="Macro Breakdown" subtitle="Estimated grams logged">
          {macroChartData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-xs text-slate-400">
              Add foods to view macro distribution
            </div>
          ) : (
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={macroChartData}
                    cx="50%"
                    cy="48%"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {macroChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={MACRO_COLORS[idx % MACRO_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={10} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Quick Indian & Everyday Food Database */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Quick-Add Food Database (Estimates)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Search common Indian &amp; everyday foods and add to a meal in one click.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Roti, Dal, Paneer..."
                className="rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <select
              value={mealFilter}
              onChange={(e) => setMealFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="All">All Meals</option>
              {MEAL_CATEGORIES.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredDatabase.map((food) => (
            <div
              key={food.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {food.name}
                  </p>
                  <span className="shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    ~{food.calories} kcal
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">{food.serving}</p>
                <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-300">
                  P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleQuickAddFromDB(food, mealFilter !== 'All' ? mealFilter : null)}
                className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg bg-white py-1.5 text-xs font-semibold text-emerald-600 shadow-2xs ring-1 ring-slate-200 transition hover:bg-emerald-500 hover:text-white dark:bg-slate-900 dark:ring-slate-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Add to {mealFilter !== 'All' ? mealFilter : food.defaultMeal}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Meals Breakdown */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {MEAL_CATEGORIES.map((meal) => {
          const items = dayFoods.filter((f) => f.meal === meal);
          const mealCalories = items.reduce((s, x) => s + Number(x.calories || 0), 0);
          return (
            <div
              key={meal}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {meal}
                </h4>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  ~{mealCalories} kcal
                </span>
              </div>

              {items.length === 0 ? (
                <EmptyState
                  icon={Utensils}
                  title={`No ${meal.toLowerCase()} logged`}
                  description="Quick-add from the database above or add a custom item."
                />
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 py-2.5">
                      <div>
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.serving} • P:{item.protein}g C:{item.carbs}g F:{item.fat}g
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {item.calories} kcal
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
                          aria-label="Edit food"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg p-1 text-slate-400 hover:text-rose-600"
                          aria-label="Delete food"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add/Edit Custom Food Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Food Item' : 'Add Food Item'}
        subtitle="Enter estimated nutritional values for this serving."
      >
        <form onSubmit={handleSaveFood} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Food Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Paneer Bhurji"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Meal Category
              </label>
              <select
                value={form.meal}
                onChange={(e) => setForm({ ...form, meal: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {MEAL_CATEGORIES.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Serving Size
              </label>
              <input
                type="text"
                value={form.serving}
                onChange={(e) => setForm({ ...form, serving: e.target.value })}
                placeholder="1 bowl / 100g"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Calories (est. kcal)
              </label>
              <input
                type="number"
                min={0}
                value={form.calories}
                onChange={(e) => setForm({ ...form, calories: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Protein (g)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={form.protein}
                onChange={(e) => setForm({ ...form, protein: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Carbs (g)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={form.carbs}
                onChange={(e) => setForm({ ...form, carbs: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Fat (g)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={form.fat}
                onChange={(e) => setForm({ ...form, fat: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Fiber (g)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={form.fiber}
                onChange={(e) => setForm({ ...form, fiber: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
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
              {editingItem ? 'Update Item' : 'Add Food'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteFoodLog(deleteTarget.id)}
        title="Delete Food Entry"
        message={`Remove "${deleteTarget?.name}" from your nutrition log?`}
        confirmText="Delete"
      />
    </div>
  );
}
