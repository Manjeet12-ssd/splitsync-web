import { CheckCircle2, Info, AlertTriangle, X, RefreshCw } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-[90] flex w-full max-w-xs flex-col gap-2"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'warning'
              ? AlertTriangle
              : toast.key === 'sync-progress'
                ? RefreshCw
                : Info;

        const accent =
          toast.tone === 'success'
            ? 'text-[#10B981]'
            : toast.tone === 'warning'
              ? 'text-[#F59E0B]'
              : toast.tone === 'error'
                ? 'text-[#EF4444]'
                : 'text-[#22D3EE]';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-2.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-2.5 shadow-lg dark:border-[#27272A] dark:bg-[#18181B]"
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${accent} ${toast.key === 'sync-progress' && toast.tone === 'info' ? 'animate-spin' : ''}`} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#09090B] dark:text-[#F4F4F5]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
