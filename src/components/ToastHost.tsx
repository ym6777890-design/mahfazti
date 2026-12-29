import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../store';

export const ToastHost: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 inset-x-0 z-[80] flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'error'
            ? AlertCircle
            : Info;
        const colorCls =
          toast.tone === 'success'
            ? 'bg-emerald-600 text-white border-emerald-500'
            : toast.tone === 'error'
            ? 'bg-rose-600 text-white border-rose-500'
            : 'bg-slate-900 dark:bg-slate-800 text-white border-slate-700';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border shadow-xl text-sm font-medium animate-fade-up max-w-md ${colorCls}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="opacity-75 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
