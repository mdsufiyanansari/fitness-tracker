import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useFitness } from '../../context/FitnessContext';

const STYLE_BY_TYPE = {
  success: {
    icon: CheckCircle2,
    classes:
      'border-emerald-200 bg-white text-slate-800 dark:border-emerald-900/60 dark:bg-slate-900 dark:text-slate-100',
    iconColor: 'text-emerald-500',
  },
  error: {
    icon: AlertCircle,
    classes:
      'border-rose-200 bg-white text-slate-800 dark:border-rose-900/60 dark:bg-slate-900 dark:text-slate-100',
    iconColor: 'text-rose-500',
  },
  info: {
    icon: Info,
    classes:
      'border-sky-200 bg-white text-slate-800 dark:border-sky-900/60 dark:bg-slate-900 dark:text-slate-100',
    iconColor: 'text-sky-500',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useFitness();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:bottom-5">
      {toasts.map((toast) => {
        const cfg = STYLE_BY_TYPE[toast.type] || STYLE_BY_TYPE.success;
        const Icon = cfg.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all ${cfg.classes}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cfg.iconColor}`} />
            <div className="flex-1 text-sm">
              {toast.title && <p className="font-semibold">{toast.title}</p>}
              <p className="text-slate-600 dark:text-slate-300">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
