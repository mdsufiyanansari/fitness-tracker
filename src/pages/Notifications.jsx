import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  Trash2,
  Footprints,
  Droplets,
  Dumbbell,
  Moon,
  Trophy,
  Plus,
} from 'lucide-react';
import { useFitness } from '../context/FitnessContext';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { formatRelativeTime } from '../utils/dateUtils';

const TYPE_STYLES = {
  steps: { icon: Footprints, bg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400' },
  water: { icon: Droplets, bg: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400' },
  workout: { icon: Dumbbell, bg: 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400' },
  sleep: { icon: Moon, bg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400' },
  achievement: { icon: Trophy, bg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400' },
  general: { icon: Bell, bg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
};

export default function Notifications() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearAllNotifications,
    pushNotification,
    todaySummary,
    settings,
  } = useFitness();

  const [filter, setFilter] = useState('All');
  const [confirmClear, setConfirmClear] = useState(false);

  const visible =
    filter === 'Unread' ? notifications.filter((n) => !n.read) : notifications;

  const triggerLocalCheckReminder = () => {
    const remainingSteps = Math.max(0, settings.stepGoal - todaySummary.steps);
    pushNotification(
      'Hydration & Movement Check',
      remainingSteps > 0
        ? `You have ${remainingSteps.toLocaleString()} steps left today—a quick 15-minute walk and 250ml water will boost both goals!`
        : 'You crushed your step goal today! Remember to log your water and evening recovery.',
      'steps'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Notification Center
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Local in-app reminders for steps, hydration, workouts, sleep, and milestones.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={triggerLocalCheckReminder}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
          >
            <Plus className="h-3.5 w-3.5" />
            Check-In Reminder
          </button>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            disabled={notifications.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read
          </button>
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            disabled={notifications.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-40 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </button>
        </div>
      </div>

      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
        {['All', 'Unread'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === tab
                ? 'bg-emerald-500 text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Bell}
          title={filter === 'Unread' ? 'No unread notifications' : 'Your inbox is clear'}
          description="Local reminders and achievement alerts will appear here as you log your progress."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((notif) => {
            const style = TYPE_STYLES[notif.type] || TYPE_STYLES.general;
            const Icon = style.icon;
            return (
              <div
                key={notif.id}
                className={`flex items-start justify-between gap-4 rounded-2xl border p-4 shadow-xs transition ${
                  notif.read
                    ? 'border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-900'
                    : 'border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.bg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {notif.title}
                      </h3>
                      {!notif.read && (
                        <span className="h-2 w-2 rounded-full bg-emerald-500" title="Unread" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {notif.message}
                    </p>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      {formatRelativeTime(notif.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(notif.id)}
                      className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-600 ring-1 ring-slate-200 hover:bg-emerald-50 dark:bg-slate-800 dark:ring-slate-700"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteNotification(notif.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    aria-label="Delete notification"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        isOpen={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={clearAllNotifications}
        title="Clear All Notifications"
        message="Remove all notifications from your local inbox?"
        confirmText="Clear All"
      />
    </div>
  );
}
