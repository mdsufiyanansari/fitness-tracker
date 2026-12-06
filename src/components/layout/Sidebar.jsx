import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Footprints,
  Dumbbell,
  Utensils,
  Droplets,
  Moon,
  HeartPulse,
  Target,
  Trophy,
  BarChart3,
  Bell,
  User,
  Settings,
  LogOut,
  Flame,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFitness } from '../../context/FitnessContext';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Trackers',
    items: [
      { to: '/activity', label: 'Activity', icon: Footprints },
      { to: '/workouts', label: 'Workouts', icon: Dumbbell },
      { to: '/nutrition', label: 'Diet & Nutrition', icon: Utensils },
      { to: '/water', label: 'Water Intake', icon: Droplets },
      { to: '/sleep', label: 'Sleep Tracker', icon: Moon },
      { to: '/health-metrics', label: 'Health Metrics', icon: HeartPulse },
    ],
  },
  {
    label: 'Progress & Account',
    items: [
      { to: '/goals', label: 'Goals', icon: Target },
      { to: '/challenges', label: 'Challenges', icon: Trophy },
      { to: '/notifications', label: 'Notifications', icon: Bell, badge: true },
      { to: '/profile', label: 'Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function Sidebar({ isOpenMobile, onCloseMobile }) {
  const { logout } = useAuth();
  const { streak, unreadNotificationsCount } = useFitness();

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-slate-900 text-slate-100 transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <NavLink
            to="/dashboard"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md shadow-emerald-500/30">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-base font-extrabold tracking-tight text-white">
                FitTrack <span className="text-emerald-400">Pro</span>
              </span>
              <p className="text-[10px] font-medium text-slate-400">Health &amp; Fitness OS</p>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-4 mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-200">Active Streak</span>
            <span className="inline-flex items-center gap-1 font-display text-sm font-bold text-emerald-400">
              <Flame className="h-4 w-4 fill-emerald-400 text-emerald-400" />
              {streak} {streak === 1 ? 'day' : 'days'}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onCloseMobile}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                          isActive
                            ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/25'
                            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                        }`
                      }
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && unreadNotificationsCount > 0 && (
                        <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {unreadNotificationsCount}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-800 p-3">
          <button
            type="button"
            onClick={() => {
              onCloseMobile?.();
              logout();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
