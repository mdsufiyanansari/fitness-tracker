import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, Download, Flame } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useFitness } from '../../context/FitnessContext';
import { exportFitnessDataCSV } from '../../utils/exportUtils';

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/activity': 'Activity Tracker',
  '/workouts': 'Workout Tracker',
  '/nutrition': 'Diet & Nutrition',
  '/water': 'Water Intake',
  '/sleep': 'Sleep Tracker',
  '/health-metrics': 'Health Metrics',
  '/goals': 'Goals',
  '/challenges': 'Fitness Challenges',
  '/analytics': 'Progress & Analytics',
  '/notifications': 'Notifications',
  '/profile': 'My Profile',
  '/settings': 'Settings',
};

export function Navbar({ onOpenMobileMenu }) {
  const { isDark, toggleTheme } = useTheme();
  const { profile, user } = useAuth();
  const {
    unreadNotificationsCount,
    streak,
    activities,
    workouts,
    nutrition,
    water,
    sleep,
    health,
    goals,
    addToast,
  } = useFitness();
  const location = useLocation();

  const pageTitle = location.pathname.startsWith('/workout/')
    ? 'Active Workout Session'
    : ROUTE_TITLES[location.pathname] || 'FitTrack Pro';

  const displayName = profile?.fullName || user?.fullName || 'Athlete';
  const initials = displayName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleExport = () => {
    exportFitnessDataCSV({ activities, workouts, nutrition, water, sleep, health, goals });
    addToast('Fitness data exported as CSV', 'success');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="font-display text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div
          className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:inline-flex dark:bg-emerald-950/60 dark:text-emerald-300"
          title="Current consecutive active days"
        >
          <Flame className="h-3.5 w-3.5 fill-emerald-500 text-emerald-500" />
          <span>{streak}d streak</span>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 md:inline-flex dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          title="Export fitness data to CSV"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export CSV</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>

        <Link
          to="/notifications"
          className="relative rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
            </span>
          )}
        </Link>

        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-xl p-1 pr-2 transition hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {profile?.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={displayName}
              className="h-8 w-8 rounded-full object-cover ring-2 ring-emerald-500/30"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">
              {initials}
            </div>
          )}
          <span className="hidden text-sm font-semibold text-slate-700 sm:inline dark:text-slate-200">
            {displayName.split(' ')[0]}
          </span>
        </Link>
      </div>
    </header>
  );
}
