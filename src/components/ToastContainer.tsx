import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none w-[90%] max-w-sm">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-xl backdrop-blur-md text-xs font-semibold text-white border transition-all animate-in fade-in slide-in-from-top-3 ${
              isSuccess 
                ? 'bg-zinc-900/95 border-emerald-500/50 text-emerald-100 shadow-emerald-950/20' 
                : isError 
                ? 'bg-zinc-900/95 border-rose-500/50 text-rose-100 shadow-rose-950/20'
                : 'bg-zinc-900/95 border-zinc-700/60 text-zinc-100'
            }`}
          >
            {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {isError && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {!isSuccess && !isError && <Info className="w-4 h-4 text-orange-400 shrink-0" />}
            <span className="truncate">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
};
