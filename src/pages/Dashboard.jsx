import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Footprints,
  Flame,
  Droplets,
  Moon,
  Timer,
  HeartPulse,
  Plus,
  Play,
  Utensils,
  Sparkles,
  SlidersHorizontal,
  Award,
  Trophy,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadialBarChart,
  RadialBar,
  Legend,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useFitness } from '../context/FitnessContext';
import { DashboardCard } from '../components/dashboard/DashboardCard';
import { ChartCard } from '../components/charts/ChartCard';
import { ProgressBar } from '../components/common/ProgressBar';
import { Modal } from '../components/common/Modal';
import { MOTIVATIONAL_QUOTES } from '../data/demoData';
import { WORKOUT_PLANS } from '../data/workoutPlans';
import {
  formatFullDate,
  getDateRange,
  formatShortDay,
  getTodayISO,
} from '../utils/dateUtils';
import { calculatePercentage } from '../utils/calculations';

export default function Dashboard() {
  const { profile, user } = useAuth();
  const {
    settings,
    todaySummary,
    yesterdaySummary,
    latestHealth,
    summarizeDate,
    addActivity,
    addWaterIntake,
    updateSettings,
    streak,
    personalBests,
    badges,
  } = useFitness();
  const navigate = useNavigate();

  const [quoteIdx, setQuoteIdx] = useState(() => new Date().getDate() % MOTIVATIONAL_QUOTES.length);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const widgets = settings?.dashboardWidgets || {
    showQuotes: true,
    showHealthCards: true,
    showActivityCharts: true,
    showTodayGoals: true,
    showQuickActions: true,
  };

  const displayName = profile?.fullName || user?.fullName || 'Athlete';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Weekly chart data derived directly from stored records
  const weeklyData = useMemo(() => {
    const dates = getDateRange(7);
    return dates.map((d) => {
      const s = summarizeDate(d);
      return {
        day: formatShortDay(d),
        date: d,
        steps: s.steps,
        calories: s.caloriesBurned,
        workoutMin: s.workoutMinutes,
        activeMin: s.activeMinutes,
      };
    });
  }, [summarizeDate]);

  // Progress percentages
  const stepsPct = calculatePercentage(todaySummary.steps, settings.stepGoal);
  const calPct = calculatePercentage(todaySummary.caloriesBurned, settings.calorieBurnGoal);
  const waterPct = calculatePercentage(todaySummary.waterMl, settings.waterGoalMl);
  const sleepPct = calculatePercentage(todaySummary.sleepHours, settings.sleepGoalHours);
  const activePct = calculatePercentage(todaySummary.activeMinutes, settings.workoutGoalMinutes);
  const hrVal = Number(latestHealth?.heartRate || 68);
  const hrPct = calculatePercentage(hrVal, 100);

  const radialProgressData = [
    { name: 'Sleep', value: sleepPct, fill: '#6366f1' },
    { name: 'Water', value: waterPct, fill: '#0ea5e9' },
    { name: 'Active', value: activePct, fill: '#f97316' },
    { name: 'Steps', value: stepsPct, fill: '#10b981' },
  ];

  // Deltas vs yesterday
  const stepsDelta = todaySummary.steps - yesterdaySummary.steps;
  const calDelta = todaySummary.caloriesBurned - yesterdaySummary.caloriesBurned;
  const waterDelta = Number((todaySummary.waterLiters - yesterdaySummary.waterLiters).toFixed(2));
  const sleepDelta = Number((todaySummary.sleepHours - yesterdaySummary.sleepHours).toFixed(1));
  const activeDelta = todaySummary.activeMinutes - yesterdaySummary.activeMinutes;

  const formatDelta = (val, unit) => {
    if (val > 0) return { text: `+${val} ${unit} vs yesterday`, dir: 'up' };
    if (val < 0) return { text: `${val} ${unit} vs yesterday`, dir: 'down' };
    return { text: `Same as yesterday`, dir: 'neutral' };
  };

  // Recommended workout based on profile fitnessLevel
  const recommendedPlan = useMemo(() => {
    const lvl = profile?.fitnessLevel || 'Beginner';
    return (
      WORKOUT_PLANS.find((p) => p.difficulty === lvl) || WORKOUT_PLANS[0]
    );
  }, [profile]);

  const toggleWidget = (key) => {
    updateSettings({
      dashboardWidgets: {
        ...widgets,
        [key]: !widgets[key],
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 p-6 text-white shadow-md dark:border-slate-800">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={displayName}
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-emerald-400/50"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 font-display text-lg font-extrabold text-white shadow-lg shadow-emerald-500/30">
                {initials}
              </div>
            )}
            <div>
              <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                {formatFullDate()}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                Welcome back, {displayName.split(' ')[0]}!
              </h2>
              {widgets.showQuotes && (
                <div className="mt-2 flex items-start gap-2 text-sm text-slate-300">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <p className="italic">&ldquo;{MOTIVATIONAL_QUOTES[quoteIdx]}&rdquo;</p>
                  <button
                    type="button"
                    onClick={() => setQuoteIdx((i) => (i + 1) % MOTIVATIONAL_QUOTES.length)}
                    className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                    title="Next quote"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {widgets.showQuickActions && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    addActivity({
                      date: getTodayISO(),
                      title: 'Quick Walk',
                      type: 'Walking',
                      steps: 1500,
                      distance: 1.1,
                      duration: 15,
                      calories: 65,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-400"
                >
                  <Plus className="h-4 w-4" />
                  +1,500 Steps
                </button>
                <button
                  type="button"
                  onClick={() => addWaterIntake(250)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500/90 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-400"
                >
                  <Droplets className="h-4 w-4" />
                  +250ml Water
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/workout/${recommendedPlan.id}`)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <Play className="h-4 w-4" />
                  Start Workout
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/nutrition')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
                >
                  <Utensils className="h-4 w-4" />
                  Log Meal
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              title="Customize dashboard widgets"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Customize</span>
            </button>
          </div>
        </div>
      </section>

      {/* Daily Health Summary Cards */}
      {widgets.showHealthCards && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Daily Health Summary
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Live totals for today
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <DashboardCard
              title="Daily Steps"
              value={todaySummary.steps.toLocaleString()}
              targetLabel={`Target: ${settings.stepGoal.toLocaleString()} steps`}
              percentage={stepsPct}
              icon={Footprints}
              color="emerald"
              deltaText={formatDelta(stepsDelta, 'steps').text}
              deltaDirection={formatDelta(stepsDelta, 'steps').dir}
              onClick={() => navigate('/activity')}
            />
            <DashboardCard
              title="Calories Burned"
              value={`${todaySummary.caloriesBurned} kcal`}
              targetLabel={`Target: ${settings.calorieBurnGoal} kcal (est.)`}
              percentage={calPct}
              icon={Flame}
              color="orange"
              deltaText={formatDelta(calDelta, 'kcal').text}
              deltaDirection={formatDelta(calDelta, 'kcal').dir}
              onClick={() => navigate('/activity')}
            />
            <DashboardCard
              title="Water Intake"
              value={`${todaySummary.waterLiters} L`}
              targetLabel={`Target: ${(settings.waterGoalMl / 1000).toFixed(1)} L`}
              percentage={waterPct}
              icon={Droplets}
              color="sky"
              deltaText={formatDelta(waterDelta, 'L').text}
              deltaDirection={formatDelta(waterDelta, 'L').dir}
              onClick={() => navigate('/water')}
            />
            <DashboardCard
              title="Sleep Duration"
              value={`${todaySummary.sleepHours} hrs`}
              targetLabel={`Target: ${settings.sleepGoalHours} hrs`}
              percentage={sleepPct}
              icon={Moon}
              color="indigo"
              deltaText={formatDelta(sleepDelta, 'hrs').text}
              deltaDirection={formatDelta(sleepDelta, 'hrs').dir}
              onClick={() => navigate('/sleep')}
            />
            <DashboardCard
              title="Active Minutes"
              value={`${todaySummary.activeMinutes} min`}
              targetLabel={`Target: ${settings.workoutGoalMinutes} min`}
              percentage={activePct}
              icon={Timer}
              color="purple"
              deltaText={formatDelta(activeDelta, 'min').text}
              deltaDirection={formatDelta(activeDelta, 'min').dir}
              onClick={() => navigate('/workouts')}
            />
            <DashboardCard
              title="Resting Heart Rate"
              value={`${hrVal} bpm`}
              badge="Demo / Manual"
              targetLabel="Reference resting zone: 60–100 bpm"
              percentage={hrPct}
              icon={HeartPulse}
              color="rose"
              deltaText="Manually entered / demo reading"
              deltaDirection="neutral"
              onClick={() => navigate('/health-metrics')}
            />
          </div>
        </section>
      )}

      {/* Charts & Today's Goals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {widgets.showActivityCharts && (
          <>
            <ChartCard
              title="Weekly Steps & Activity"
              subtitle="7-day step count overview"
              className="lg:col-span-2"
              action={
                <Link
                  to="/analytics"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                >
                  Full analytics <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              }
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="stepsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="steps"
                      name="Steps"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      fill="url(#stepsGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {/* Today's Goals */}
            {widgets.showTodayGoals && (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Today&apos;s Goals
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Update progress directly
                    </p>
                  </div>
                  <Link
                    to="/goals"
                    className="text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                  >
                    Manage
                  </Link>
                </div>

                <div className="space-y-4">
                  {/* Step Goal */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Steps ({todaySummary.steps.toLocaleString()} / {settings.stepGoal.toLocaleString()})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          addActivity({
                            date: getTodayISO(),
                            title: 'Quick Walk Boost',
                            type: 'Walking',
                            steps: 1000,
                            distance: 0.75,
                            duration: 10,
                            calories: 42,
                          })
                        }
                        className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                      >
                        +1,000
                      </button>
                    </div>
                    <ProgressBar value={stepsPct} color="emerald" height="h-2" />
                  </div>

                  {/* Water Goal */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Water ({todaySummary.waterLiters}L / {(settings.waterGoalMl / 1000).toFixed(1)}L)
                      </span>
                      <button
                        type="button"
                        onClick={() => addWaterIntake(250)}
                        className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 hover:bg-sky-100 dark:bg-sky-950/60 dark:text-sky-300"
                      >
                        +250ml
                      </button>
                    </div>
                    <ProgressBar value={waterPct} color="sky" height="h-2" />
                  </div>

                  {/* Sleep Goal */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Sleep ({todaySummary.sleepHours}h / {settings.sleepGoalHours}h)
                      </span>
                      <Link
                        to="/sleep"
                        className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        Log Sleep
                      </Link>
                    </div>
                    <ProgressBar value={sleepPct} color="indigo" height="h-2" />
                  </div>

                  {/* Workout Goal */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Active / Workout ({todaySummary.activeMinutes}m / {settings.workoutGoalMinutes}m)
                      </span>
                      <Link
                        to="/workouts"
                        className="rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700 hover:bg-purple-100 dark:bg-purple-950/60 dark:text-purple-300"
                      >
                        Workouts
                      </Link>
                    </div>
                    <ProgressBar value={activePct} color="purple" height="h-2" />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Second Chart Row: Calories + Workout Duration + Daily Progress Rings */}
      {widgets.showActivityCharts && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <ChartCard
            title="Calories Burned & Active Minutes"
            subtitle="7-day estimated expenditure vs active duration"
            className="lg:col-span-2"
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.45} />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="calories" name="Est. Calories (kcal)" fill="#f97316" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="activeMin" name="Active Min" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Today's Goal Rings" subtitle="Completion % across core pillars">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%"
                  cy="48%"
                  innerRadius="25%"
                  outerRadius="90%"
                  barSize={12}
                  data={radialProgressData}
                >
                  <RadialBar background clockWise dataKey="value" cornerRadius={8} />
                  <Legend iconSize={10} layout="horizontal" verticalAlign="bottom" />
                  <Tooltip formatter={(v) => `${v}%`} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {/* Personal Bests, Badges & Workout Recommendation */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Personal Bests
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
              <p className="text-xs text-slate-500 dark:text-slate-400">Best Day Steps</p>
              <p className="mt-1 font-display font-bold text-slate-900 dark:text-white">
                {personalBests.bestSteps.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
              <p className="text-xs text-slate-500 dark:text-slate-400">Longest Workout</p>
              <p className="mt-1 font-display font-bold text-slate-900 dark:text-white">
                {personalBests.longestWorkout} min
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
              <p className="text-xs text-slate-500 dark:text-slate-400">Max Burn Day</p>
              <p className="mt-1 font-display font-bold text-slate-900 dark:text-white">
                {personalBests.bestDailyCalories} kcal
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
              <p className="text-xs text-slate-500 dark:text-slate-400">Active Streak</p>
              <p className="mt-1 font-display font-bold text-emerald-600 dark:text-emerald-400">
                {streak} days
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-center gap-2">
            <Award className="h-5 w-5 text-emerald-500" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Achievement Badges
            </h3>
          </div>
          <div className="space-y-2.5">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                  b.unlocked
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40'
                }`}
              >
                <div>
                  <p className="font-semibold">{b.title}</p>
                  <p className="text-[11px] opacity-80">{b.description}</p>
                </div>
                <span className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase">
                  {b.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50 p-5 shadow-xs dark:border-emerald-900/50 dark:from-emerald-950/40 dark:to-slate-900">
          <div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              Recommended for You ({profile?.fitnessLevel || 'Beginner'})
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
              {recommendedPlan.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {recommendedPlan.description}
            </p>
            <div className="mt-4 flex gap-4 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <span>{recommendedPlan.duration} min</span>
              <span>~{recommendedPlan.estimatedCalories} kcal</span>
              <span>{recommendedPlan.exercises.length} exercises</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/workout/${recommendedPlan.id}`)}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
          >
            <Play className="h-4 w-4" />
            Start Recommended Plan
          </button>
        </div>
      </div>

      {/* Dashboard Customization Modal */}
      <Modal
        isOpen={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        title="Customize Dashboard"
        subtitle="Choose which sections appear on your home overview."
      >
        <div className="space-y-3">
          {[
            { key: 'showQuotes', label: 'Daily Motivational Quote' },
            { key: 'showQuickActions', label: 'Quick Action Buttons' },
            { key: 'showHealthCards', label: 'Daily Health Summary Cards' },
            { key: 'showActivityCharts', label: 'Activity & Progress Charts' },
            { key: 'showTodayGoals', label: "Today's Goals Panel" },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-3.5 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
            >
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {item.label}
              </span>
              <input
                type="checkbox"
                checked={Boolean(widgets[item.key])}
                onChange={() => toggleWidget(item.key)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
              />
            </label>
          ))}
        </div>
      </Modal>
    </div>
  );
}
