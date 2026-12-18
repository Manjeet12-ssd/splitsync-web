import { Database, RefreshCw, RotateCcw, Wifi, WifiOff, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { SyncQueueItem } from '../../types/task';

interface SyncQueueDrawerProps {
  queue: SyncQueueItem[];
  onFlush: () => Promise<void>;
  onResetSeed: () => Promise<void>;
}

export function SyncQueueDrawer({ queue, onFlush, onResetSeed }: SyncQueueDrawerProps) {
  const open = useAppStore((s) => s.queueDrawerOpen);
  const setOpen = useAppStore((s) => s.setQueueDrawerOpen);
  const isOnline = useAppStore((s) => s.isOnline);
  const isSyncing = useAppStore((s) => s.isSyncing);
  const toggleOnline = useAppStore((s) => s.toggleOnline);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Offline Sync Queue Inspector"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E4E4E7] bg-white shadow-2xl dark:border-[#27272A] dark:bg-[#111116]"
      >
        <header className="flex items-center justify-between border-b border-[#E4E4E7] px-4 py-3 dark:border-[#27272A]">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#22D3EE]" />
            <h2 className="font-display text-sm font-bold text-[#09090B] dark:text-[#F4F4F5]">
              IndexedDB Sync Queue
            </h2>
            <span className="rounded bg-[#22D3EE]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0891B2] tabular-nums dark:text-[#22D3EE]">
              {queue.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close sync queue drawer"
            className="rounded p-1 text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex items-center justify-between gap-2 border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2.5 text-xs dark:border-[#27272A] dark:bg-[#0D0D12]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#09090B] dark:text-[#F4F4F5]">
            {isOnline ? (
              <>
                <Wifi className="h-3.5 w-3.5 text-[#10B981]" />
                Simulated Online
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5 text-[#F59E0B]" />
                Simulated Offline
              </>
            )}
          </span>
          <button
            type="button"
            onClick={toggleOnline}
            className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#09090B] hover:border-[#6366F1] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
          >
            Go {isOnline ? 'Offline' : 'Online'}
          </button>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {queue.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D4D4D8] p-6 text-center dark:border-[#27272A]">
              <p className="text-xs font-medium text-[#09090B] dark:text-[#F4F4F5]">
                Queue is clean &amp; synced
              </p>
              <p className="mt-1 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                Toggle Offline Mode in the top bar and edit or drag tasks to watch mutations persist
                inside IndexedDB here.
              </p>
            </div>
          ) : (
            queue.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#18181B]/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-[#6366F1]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#4F46E5] uppercase dark:text-[#C7D2FE]">
                    {item.type}
                  </span>
                  <span className="font-mono text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                    {new Date(item.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-[#09090B] dark:text-[#F4F4F5]">
                  {item.summary}
                </p>
                <pre className="mt-2 overflow-x-auto rounded bg-[#09090B] p-2 font-mono text-[10px] text-[#22D3EE]">
                  {JSON.stringify(item.payload, null, 2)}
                </pre>
              </div>
            ))
          )}
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-[#E4E4E7] px-4 py-3 dark:border-[#27272A]">
          <button
            type="button"
            onClick={() => {
              void onResetSeed();
              setOpen(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] px-2.5 py-1.5 text-xs font-medium text-[#71717A] hover:border-[#EF4444] hover:text-[#EF4444] dark:border-[#27272A] dark:text-[#A1A1AA]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset seed data
          </button>

          <button
            type="button"
            disabled={queue.length === 0 || !isOnline || isSyncing}
            onClick={() => void onFlush()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#6366F1] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5558E6] disabled:opacity-45"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing…' : 'Sync now'}
          </button>
        </footer>
      </aside>
    </div>
  );
}
