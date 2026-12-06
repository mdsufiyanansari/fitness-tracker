import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  createInitialDemoData,
  DEFAULT_SETTINGS,
  CHALLENGE_TEMPLATES,
} from '../data/demoData';
import { getTodayISO, getOffsetDateISO, isWithinLastDays } from '../utils/dateUtils';
import { calculateStreak, getPersonalBests } from '../utils/calculations';

const FitnessContext = createContext(null);

const INITIAL_DEMO = createInitialDemoData();

export function FitnessProvider({ children }) {
  const [activities, setActivities] = useLocalStorage('fittrack_activities', INITIAL_DEMO.activities);
  const [workouts, setWorkouts] = useLocalStorage('fittrack_workouts', INITIAL_DEMO.workouts);
  const [nutrition, setNutrition] = useLocalStorage('fittrack_nutrition', INITIAL_DEMO.nutrition);
  const [water, setWater] = useLocalStorage('fittrack_water', INITIAL_DEMO.water);
  const [sleep, setSleep] = useLocalStorage('fittrack_sleep', INITIAL_DEMO.sleep);
  const [health, setHealth] = useLocalStorage('fittrack_health', INITIAL_DEMO.health);
  const [goals, setGoals] = useLocalStorage('fittrack_goals', INITIAL_DEMO.goals);
  const [challenges, setChallenges] = useLocalStorage('fittrack_challenges', INITIAL_DEMO.challenges);
  const [notifications, setNotifications] = useLocalStorage(
    'fittrack_notifications',
    INITIAL_DEMO.notifications
  );
  const [settings, setSettings] = useLocalStorage('fittrack_settings', DEFAULT_SETTINGS);

  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'success', title = '') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type, title }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const pushNotification = useCallback(
    (title, message, type = 'general') => {
      const newItem = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title,
        message,
        type,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [newItem, ...(prev || [])].slice(0, 40));
    },
    [setNotifications]
  );

  // Activity CRUD
  const addActivity = useCallback(
    (activity) => {
      const newActivity = {
        id: `act-${Date.now()}`,
        date: activity.date || getTodayISO(),
        title: activity.title || activity.type || 'Physical Activity',
        type: activity.type || 'Walking',
        steps: Number(activity.steps || 0),
        distance: Number(activity.distance || 0),
        duration: Number(activity.duration || 0),
        calories: Number(activity.calories || 0),
        notes: activity.notes || '',
      };
      setActivities((prev) => [newActivity, ...(prev || [])]);
      addToast(`Logged ${newActivity.title} (${newActivity.calories} kcal)`, 'success');
      return newActivity;
    },
    [setActivities, addToast]
  );

  const updateActivity = useCallback(
    (id, updates) => {
      setActivities((prev) =>
        (prev || []).map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      addToast('Activity updated', 'success');
    },
    [setActivities, addToast]
  );

  const deleteActivity = useCallback(
    (id) => {
      setActivities((prev) => (prev || []).filter((item) => item.id !== id));
      addToast('Activity deleted', 'info');
    },
    [setActivities, addToast]
  );

  // Workout CRUD
  const addWorkout = useCallback(
    (workout) => {
      const newWorkout = {
        id: `wk-${Date.now()}`,
        planId: workout.planId || null,
        title: workout.title || 'Custom Workout',
        category: workout.category || 'Strength Training',
        date: workout.date || getTodayISO(),
        duration: Number(workout.duration || 0),
        calories: Number(workout.calories || 0),
        exercises: workout.exercises || [],
        notes: workout.notes || '',
      };
      setWorkouts((prev) => [newWorkout, ...(prev || [])]);
      pushNotification(
        'Workout Completed!',
        `Finished "${newWorkout.title}" (${newWorkout.duration} min, ~${newWorkout.calories} kcal).`,
        'workout'
      );
      addToast(`Workout saved: ${newWorkout.title}`, 'success');
      return newWorkout;
    },
    [setWorkouts, pushNotification, addToast]
  );

  const deleteWorkout = useCallback(
    (id) => {
      setWorkouts((prev) => (prev || []).filter((w) => w.id !== id));
      addToast('Workout record removed', 'info');
    },
    [setWorkouts, addToast]
  );

  // Nutrition CRUD
  const addFoodLog = useCallback(
    (food) => {
      const entry = {
        id: `nut-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date: food.date || getTodayISO(),
        meal: food.meal || 'Snacks',
        name: food.name,
        serving: food.serving || '1 serving',
        calories: Number(food.calories || 0),
        protein: Number(food.protein || 0),
        carbs: Number(food.carbs || 0),
        fat: Number(food.fat || 0),
        fiber: Number(food.fiber || 0),
      };
      setNutrition((prev) => [entry, ...(prev || [])]);
      addToast(`Added ${entry.name} (${entry.calories} est. kcal)`, 'success');
      return entry;
    },
    [setNutrition, addToast]
  );

  const updateFoodLog = useCallback(
    (id, updates) => {
      setNutrition((prev) =>
        (prev || []).map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      addToast('Food entry updated', 'success');
    },
    [setNutrition, addToast]
  );

  const deleteFoodLog = useCallback(
    (id) => {
      setNutrition((prev) => (prev || []).filter((item) => item.id !== id));
      addToast('Food entry deleted', 'info');
    },
    [setNutrition, addToast]
  );

  // Water CRUD
  const addWaterIntake = useCallback(
    (amountMl, date = getTodayISO()) => {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
        2,
        '0'
      )}`;
      const entry = {
        id: `wat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date,
        amount: Number(amountMl),
        time,
      };
      setWater((prev) => [entry, ...(prev || [])]);
      addToast(`+${amountMl}ml water logged`, 'success');
      return entry;
    },
    [setWater, addToast]
  );

  const removeLastWaterEntry = useCallback(
    (date = getTodayISO()) => {
      setWater((prev) => {
        const list = prev || [];
        const idx = list.findIndex((item) => item.date === date);
        if (idx === -1) return list;
        const next = [...list];
        next.splice(idx, 1);
        return next;
      });
      addToast('Removed most recent water entry', 'info');
    },
    [setWater, addToast]
  );

  const deleteWaterEntry = useCallback(
    (id) => {
      setWater((prev) => (prev || []).filter((item) => item.id !== id));
      addToast('Water entry removed', 'info');
    },
    [setWater, addToast]
  );

  // Sleep CRUD
  const addSleepLog = useCallback(
    (entry) => {
      const newEntry = {
        id: `slp-${Date.now()}`,
        date: entry.date || getTodayISO(),
        sleepTime: entry.sleepTime,
        wakeTime: entry.wakeTime,
        duration: Number(entry.duration || 0),
        quality: entry.quality || 'Good',
        notes: entry.notes || '',
      };
      setSleep((prev) => [newEntry, ...(prev || [])]);
      addToast(`Logged ${newEntry.duration} hrs of sleep (${newEntry.quality})`, 'success');
      return newEntry;
    },
    [setSleep, addToast]
  );

  const deleteSleepLog = useCallback(
    (id) => {
      setSleep((prev) => (prev || []).filter((item) => item.id !== id));
      addToast('Sleep log deleted', 'info');
    },
    [setSleep, addToast]
  );

  // Health Metrics CRUD
  const addHealthMetric = useCallback(
    (metric) => {
      const entry = {
        id: `hlth-${Date.now()}`,
        date: metric.date || getTodayISO(),
        weight: Number(metric.weight || 0),
        height: Number(metric.height || 0),
        heartRate: metric.heartRate ? Number(metric.heartRate) : '',
        bloodPressure: metric.bloodPressure || '',
        bodyFat: metric.bodyFat ? Number(metric.bodyFat) : '',
        notes: metric.notes || '',
      };
      setHealth((prev) => [entry, ...(prev || [])]);
      addToast('Health measurement recorded', 'success');
      return entry;
    },
    [setHealth, addToast]
  );

  const updateHealthMetric = useCallback(
    (id, updates) => {
      setHealth((prev) =>
        (prev || []).map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      addToast('Health measurement updated', 'success');
    },
    [setHealth, addToast]
  );

  const deleteHealthMetric = useCallback(
    (id) => {
      setHealth((prev) => (prev || []).filter((item) => item.id !== id));
      addToast('Health measurement removed', 'info');
    },
    [setHealth, addToast]
  );

  // Goals CRUD
  const addGoal = useCallback(
    (goal) => {
      const entry = {
        id: `goal-${Date.now()}`,
        title: goal.title,
        category: goal.category || 'Fitness',
        current: Number(goal.current || 0),
        target: Number(goal.target || 1),
        unit: goal.unit || '',
        targetDate: goal.targetDate || getOffsetDateISO(14),
        completed: Boolean(goal.completed),
        autoSync: goal.autoSync || null,
      };
      setGoals((prev) => [entry, ...(prev || [])]);
      addToast(`Created goal: ${entry.title}`, 'success');
      return entry;
    },
    [setGoals, addToast]
  );

  const updateGoal = useCallback(
    (id, updates) => {
      setGoals((prev) =>
        (prev || []).map((g) => {
          if (g.id !== id) return g;
          const next = { ...g, ...updates };
          if (updates.completed && !g.completed) {
            pushNotification('Goal Completed!', `Congratulations on completing "${next.title}"!`, 'achievement');
          }
          return next;
        })
      );
      addToast('Goal updated', 'success');
    },
    [setGoals, pushNotification, addToast]
  );

  const deleteGoal = useCallback(
    (id) => {
      setGoals((prev) => (prev || []).filter((g) => g.id !== id));
      addToast('Goal deleted', 'info');
    },
    [setGoals, addToast]
  );

  // Challenges actions
  const toggleJoinChallenge = useCallback(
    (challengeId) => {
      setChallenges((prev) =>
        (prev || CHALLENGE_TEMPLATES).map((ch) =>
          ch.id === challengeId ? { ...ch, joined: !ch.joined } : ch
        )
      );
      addToast('Challenge membership updated', 'success');
    },
    [setChallenges, addToast]
  );

  const toggleChallengeDay = useCallback(
    (challengeId, dayIndex) => {
      setChallenges((prev) =>
        (prev || []).map((ch) => {
          if (ch.id !== challengeId) return ch;
          const nextDays = [...(ch.streakDays || Array.from({ length: ch.durationDays }, () => false))];
          nextDays[dayIndex] = !nextDays[dayIndex];
          const completedDays = nextDays.filter(Boolean).length;
          return { ...ch, joined: true, streakDays: nextDays, completedDays };
        })
      );
    },
    [setChallenges]
  );

  // Notifications
  const markNotificationRead = useCallback(
    (id) => {
      setNotifications((prev) => (prev || []).map((n) => (n.id === id ? { ...n, read: true } : n)));
    },
    [setNotifications]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => (prev || []).map((n) => ({ ...n, read: true })));
    addToast('All notifications marked as read', 'info');
  }, [setNotifications, addToast]);

  const deleteNotification = useCallback(
    (id) => {
      setNotifications((prev) => (prev || []).filter((n) => n.id !== id));
    },
    [setNotifications]
  );

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    addToast('All notifications cleared', 'info');
  }, [setNotifications, addToast]);

  // Settings & resets
  const updateSettings = useCallback(
    (updates) => {
      setSettings((prev) => ({
        ...DEFAULT_SETTINGS,
        ...prev,
        ...updates,
        notifications: {
          ...DEFAULT_SETTINGS.notifications,
          ...(prev?.notifications || {}),
          ...(updates?.notifications || {}),
        },
        dashboardWidgets: {
          ...DEFAULT_SETTINGS.dashboardWidgets,
          ...(prev?.dashboardWidgets || {}),
          ...(updates?.dashboardWidgets || {}),
        },
      }));
      addToast('Settings saved', 'success');
    },
    [setSettings, addToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoData();
    setActivities(fresh.activities);
    setWorkouts(fresh.workouts);
    setNutrition(fresh.nutrition);
    setWater(fresh.water);
    setSleep(fresh.sleep);
    setHealth(fresh.health);
    setGoals(fresh.goals);
    setChallenges(fresh.challenges);
    setNotifications(fresh.notifications);
    setSettings(fresh.settings);
    addToast('Demo fitness data restored', 'success');
  }, [
    setActivities,
    setWorkouts,
    setNutrition,
    setWater,
    setSleep,
    setHealth,
    setGoals,
    setChallenges,
    setNotifications,
    setSettings,
    addToast,
  ]);

  const clearAllFitnessData = useCallback(() => {
    setActivities([]);
    setWorkouts([]);
    setNutrition([]);
    setWater([]);
    setSleep([]);
    setHealth([]);
    setGoals([]);
    setChallenges(
      CHALLENGE_TEMPLATES.map((c) => ({
        ...c,
        joined: false,
        completedDays: 0,
        streakDays: Array.from({ length: c.durationDays }, () => false),
      }))
    );
    setNotifications([]);
    setSettings(DEFAULT_SETTINGS);
    addToast('All tracking data cleared', 'info');
  }, [
    setActivities,
    setWorkouts,
    setNutrition,
    setWater,
    setSleep,
    setHealth,
    setGoals,
    setChallenges,
    setNotifications,
    setSettings,
    addToast,
  ]);

  // Aggregated Daily Summaries (Today & Yesterday)
  const summarizeDate = useCallback(
    (isoDate) => {
      const dayActivities = (activities || []).filter((a) => a.date === isoDate);
      const dayWorkouts = (workouts || []).filter((w) => w.date === isoDate);
      const dayWater = (water || []).filter((w) => w.date === isoDate);
      const daySleep = (sleep || []).filter((s) => s.date === isoDate);
      const dayFood = (nutrition || []).filter((n) => n.date === isoDate);

      const steps = dayActivities.reduce((sum, a) => sum + Number(a.steps || 0), 0);
      const distance = Number(
        dayActivities.reduce((sum, a) => sum + Number(a.distance || 0), 0).toFixed(1)
      );
      const activityCalories = dayActivities.reduce((sum, a) => sum + Number(a.calories || 0), 0);
      const workoutCalories = dayWorkouts.reduce((sum, w) => sum + Number(w.calories || 0), 0);
      const caloriesBurned = activityCalories + workoutCalories;

      const activityMinutes = dayActivities.reduce((sum, a) => sum + Number(a.duration || 0), 0);
      const workoutMinutes = dayWorkouts.reduce((sum, w) => sum + Number(w.duration || 0), 0);
      const activeMinutes = activityMinutes + workoutMinutes;

      const waterMl = dayWater.reduce((sum, w) => sum + Number(w.amount || 0), 0);
      const sleepHours =
        daySleep.length > 0
          ? Number(
              daySleep.reduce((sum, s) => sum + Number(s.duration || 0), 0).toFixed(2)
            )
          : 0;

      const caloriesConsumed = dayFood.reduce((sum, f) => sum + Number(f.calories || 0), 0);
      const protein = Number(dayFood.reduce((sum, f) => sum + Number(f.protein || 0), 0).toFixed(1));
      const carbs = Number(dayFood.reduce((sum, f) => sum + Number(f.carbs || 0), 0).toFixed(1));
      const fat = Number(dayFood.reduce((sum, f) => sum + Number(f.fat || 0), 0).toFixed(1));
      const fiber = Number(dayFood.reduce((sum, f) => sum + Number(f.fiber || 0), 0).toFixed(1));

      return {
        date: isoDate,
        steps,
        distance,
        caloriesBurned,
        activeMinutes,
        workoutMinutes,
        waterMl,
        waterLiters: Number((waterMl / 1000).toFixed(2)),
        sleepHours,
        caloriesConsumed,
        protein,
        carbs,
        fat,
        fiber,
      };
    },
    [activities, workouts, water, sleep, nutrition]
  );

  const todaySummary = useMemo(() => summarizeDate(getTodayISO()), [summarizeDate]);
  const yesterdaySummary = useMemo(() => summarizeDate(getOffsetDateISO(-1)), [summarizeDate]);

  const latestHealth = useMemo(() => {
    const sorted = [...(health || [])].sort((a, b) => (a.date < b.date ? 1 : -1));
    return sorted[0] || { weight: 72.5, height: 175, heartRate: 65, bloodPressure: '116/75', bodyFat: 17.4 };
  }, [health]);

  const streak = useMemo(() => calculateStreak(activities, workouts, water), [activities, workouts, water]);

  const personalBests = useMemo(
    () => getPersonalBests(activities, workouts, sleep, water),
    [activities, workouts, sleep, water]
  );

  const unreadNotificationsCount = useMemo(
    () => (notifications || []).filter((n) => !n.read).length,
    [notifications]
  );

  const badges = useMemo(() => {
    const weeklyWorkouts = (workouts || []).filter((w) => isWithinLastDays(w.date, 7)).length;
    return [
      {
        id: 'badge-steps',
        title: '10K Stepper',
        description: 'Reach 10,000+ steps in a single day',
        unlocked: personalBests.bestSteps >= 10000,
      },
      {
        id: 'badge-streak',
        title: '5-Day Streak',
        description: 'Stay active for 5 consecutive days',
        unlocked: streak >= 5,
      },
      {
        id: 'badge-water',
        title: 'Hydration Pro',
        description: 'Drink 3.0L+ water in a day',
        unlocked: personalBests.bestWater >= 3000,
      },
      {
        id: 'badge-workouts',
        title: 'Weekly Warrior',
        description: 'Complete 4+ workouts in the past 7 days',
        unlocked: weeklyWorkouts >= 4,
      },
      {
        id: 'badge-sleep',
        title: 'Sleep Champion',
        description: 'Log 8+ hours of quality rest',
        unlocked: personalBests.bestSleep >= 8,
      },
    ];
  }, [personalBests, streak, workouts]);

  return (
    <FitnessContext.Provider
      value={{
        activities: activities || [],
        workouts: workouts || [],
        nutrition: nutrition || [],
        water: water || [],
        sleep: sleep || [],
        health: health || [],
        goals: goals || [],
        challenges: challenges || [],
        notifications: notifications || [],
        settings: settings || DEFAULT_SETTINGS,
        toasts,
        addToast,
        dismissToast,
        addActivity,
        updateActivity,
        deleteActivity,
        addWorkout,
        deleteWorkout,
        addFoodLog,
        updateFoodLog,
        deleteFoodLog,
        addWaterIntake,
        removeLastWaterEntry,
        deleteWaterEntry,
        addSleepLog,
        deleteSleepLog,
        addHealthMetric,
        updateHealthMetric,
        deleteHealthMetric,
        addGoal,
        updateGoal,
        deleteGoal,
        toggleJoinChallenge,
        toggleChallengeDay,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        clearAllNotifications,
        pushNotification,
        updateSettings,
        resetDemoData,
        clearAllFitnessData,
        summarizeDate,
        todaySummary,
        yesterdaySummary,
        latestHealth,
        streak,
        personalBests,
        unreadNotificationsCount,
        badges,
      }}
    >
      {children}
    </FitnessContext.Provider>
  );
}

export function useFitness() {
  const ctx = useContext(FitnessContext);
  if (!ctx) throw new Error('useFitness must be used within FitnessProvider');
  return ctx;
}
