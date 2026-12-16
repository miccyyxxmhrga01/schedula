import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useSchedula } from '../../store/schedulaStore';
import type { ToastMessage } from '../../types/schedula';

const TOAST_STYLES: Record<
  ToastMessage['type'],
  { icon: React.ReactNode; badgeBg: string; border: string }
> = {
  success: {
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
    badgeBg: 'bg-emerald-50',
    border: 'border-emerald-200/80',
  },
  error: {
    icon: <XCircle className="h-4 w-4 text-rose-600" />,
    badgeBg: 'bg-rose-50',
    border: 'border-rose-200/80',
  },
  warning: {
    icon: <AlertTriangle className="h-4 w-4 text-[#FF6B1A]" />,
    badgeBg: 'bg-[#FFF3EB]',
    border: 'border-[#FFD4B8]',
  },
  info: {
    icon: <Info className="h-4 w-4 text-sky-600" />,
    badgeBg: 'bg-sky-50',
    border: 'border-sky-200/80',
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSchedula();

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-[0_12px_32px_-8px_rgba(15,17,23,0.12)] ${style.border}`}
            >
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.badgeBg}`}
              >
                {style.icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-snug text-[#0F1117]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-[#5B6270]">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-md p-1 text-[#8E95A3] transition-colors hover:bg-[#F7F8FA] hover:text-[#0F1117]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
