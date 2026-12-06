import { getTodayISO, getOffsetDateISO } from './dateUtils.js';

export function calculatePercentage(current, target) {
  if (!target || target <= 0) return 0;
  return Math.min(100, Math.round((Number(current || 0) / Number(target)) * 100));
}

export function calculateRawPercentage(current, target) {
  if (!target || target <= 0) return 0;
  return Math.round((Number(current || 0) / Number(target)) * 100);
}

/**
 * Screening BMI calculation from weight (kg) and height (cm).
 * BMI is a general screening metric and not a clinical diagnosis.
 */
export function calculateBMI(weightKg, heightCm) {
  const w = Number(weightKg);
  const h = Number(heightCm);
  if (!w || !h || w <= 0 || h <= 0) {
    return { bmi: 0, category: 'N/A', tone: 'slate' };
  }
  const heightM = h / 100;
  const bmi = Number((w / (heightM * heightM)).toFixed(1));
  if (bmi < 18.5) return { bmi, category: 'Underweight', tone: 'amber' };
  if (bmi < 25) return { bmi, category: 'Healthy Range', tone: 'emerald' };
  if (bmi < 30) return { bmi, category: 'Overweight', tone: 'amber' };
  return { bmi, category: 'Obesity Range', tone: 'rose' };
}

export function kgToLbs(kg) {
  return Number((Number(kg || 0) * 2.20462).toFixed(1));
}

export function lbsToKg(lbs) {
  return Number((Number(lbs || 0) / 2.20462).toFixed(1));
}

export function formatWeightDisplay(weightKg, unit = 'kg') {
  const val = Number(weightKg || 0);
  if (unit === 'lbs') return `${kgToLbs(val)} lbs`;
  return `${val.toFixed(1)} kg`;
}

export function cmToFeetInches(cm) {
  const totalInches = Math.round(Number(cm || 0) / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${feet}'${inches}"`;
}

export function formatHeightDisplay(heightCm, unit = 'cm') {
  const val = Number(heightCm || 0);
  if (unit === 'ft') return cmToFeetInches(val);
  return `${Math.round(val)} cm`;
}

const MET_BY_CATEGORY = {
  'Strength Training': 5.5,
  Cardio: 7.5,
  Yoga: 3.0,
  Running: 9.8,
  Cycling: 7.5,
  HIIT: 9.5,
  Stretching: 2.5,
  'Home Workout': 6.0,
  Walking: 3.8,
  Other: 4.5,
};

/**
 * Estimates calories burned using standard MET approximation.
 */
export function estimateWorkoutCalories(category, durationMinutes, weightKg = 70) {
  const met = MET_BY_CATEGORY[category] || 5.0;
  const mins = Math.max(0, Number(durationMinutes || 0));
  const w = Math.max(35, Number(weightKg || 70));
  return Math.round(((met * 3.5 * w) / 200) * mins);
}

/**
 * Computes current consecutive-day fitness streak where user logged
 * at least one activity, workout, or >= 1500ml water.
 */
export function calculateStreak(activities = [], workouts = [], waterLogs = []) {
  const activeDates = new Set();
  activities.forEach((a) => {
    if (a.date && (a.steps > 0 || a.duration > 0 || a.calories > 0)) activeDates.add(a.date);
  });
  workouts.forEach((w) => {
    if (w.date) activeDates.add(w.date);
  });
  const waterByDate = {};
  waterLogs.forEach((entry) => {
    if (entry.date) {
      waterByDate[entry.date] = (waterByDate[entry.date] || 0) + Number(entry.amount || 0);
    }
  });
  Object.entries(waterByDate).forEach(([date, total]) => {
    if (total >= 1500) activeDates.add(date);
  });

  let streak = 0;
  const today = getTodayISO();
  let offset = activeDates.has(today) ? 0 : -1;
  while (true) {
    const checkDate = getOffsetDateISO(offset);
    if (activeDates.has(checkDate)) {
      streak += 1;
      offset -= 1;
    } else {
      break;
    }
  }
  return streak;
}

export function getPersonalBests(activities = [], workouts = [], sleepLogs = [], waterLogs = []) {
  const stepsByDay = {};
  const caloriesByDay = {};

  activities.forEach((a) => {
    if (!a.date) return;
    stepsByDay[a.date] = (stepsByDay[a.date] || 0) + Number(a.steps || 0);
    caloriesByDay[a.date] = (caloriesByDay[a.date] || 0) + Number(a.calories || 0);
  });
  workouts.forEach((w) => {
    if (!w.date) return;
    caloriesByDay[w.date] = (caloriesByDay[w.date] || 0) + Number(w.calories || 0);
  });

  const bestSteps = Math.max(0, ...Object.values(stepsByDay));
  const bestDailyCalories = Math.max(0, ...Object.values(caloriesByDay));
  const longestWorkout = workouts.reduce((max, w) => Math.max(max, Number(w.duration || 0)), 0);
  const bestSleep = sleepLogs.reduce((max, s) => Math.max(max, Number(s.duration || 0)), 0);

  const waterByDay = {};
  waterLogs.forEach((w) => {
    if (w.date) waterByDay[w.date] = (waterByDay[w.date] || 0) + Number(w.amount || 0);
  });
  const bestWater = Math.max(0, ...Object.values(waterByDay));

  return {
    bestSteps,
    bestDailyCalories,
    longestWorkout,
    bestSleep,
    bestWater,
  };
}
