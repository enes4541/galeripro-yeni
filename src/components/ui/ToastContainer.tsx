import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useToast();

  return (
    <div className="fixed top-4 right-4 z-[90] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const cls =
          toast.type === 'error'
            ? 'bg-rose-600 text-white'
            : toast.type === 'info'
              ? 'bg-navy-900 text-white'
              : 'bg-emerald-600 text-white';
        const Icon =
          toast.type === 'error'
            ? AlertCircle
            : toast.type === 'info'
              ? Info
              : CheckCircle2;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium fade-in ${cls}`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
};
