import {
  Menu,
  Moon,
  Redo2,
  RefreshCw,
  Search,
  Sun,
  Undo2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  ASSIGNEES,
  PRIORITY_META,
  TASK_LABELS,
  TASK_PRIORITIES,
  WORKSPACES,
  type TaskLabel,
  type TaskPriority,
} from '../types/task';
import type { UrlFilterState } from '../hooks/useUrlFilters';

interface TopBarProps {
  filters: UrlFilterState;
  activeFilterCount: number;
  pendingSyncCount: number;
  onSetFilter: (key: keyof UrlFilterState, value: string | null) => void;
  onClearFilters: () => void;
  onUndo: () => void;
  onRedo: () => void;
}

export function TopBar({
  filters,
  activeFilterCount,
  pendingSyncCount,
  onSetFilter,
  onClearFilters,
  onUndo,
  onRedo,
}: TopBarProps) {
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const isOnline = useAppStore((s) => s.isOnline);
  const toggleOnline = useAppStore((s) => s.toggleOnline);
  const isSyncing = useAppStore((s) => s.isSyncing);
  const syncProgressLabel = useAppStore((s) => s.syncProgressLabel);
  const setQueueDrawerOpen = useAppStore((s) => s.setQueueDrawerOpen);
  const setCommandOpen = useAppStore((s) => s.setCommandOpen);
  const setMobileSidebarOpen = useAppStore((s) => s.setMobileSidebarOpen);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const activeSprint = useAppStore((s) => s.activeSprint);
  const canUndo = useAppStore((s) => s.past.length > 0);
  const canRedo = useAppStore((s) => s.future.length > 0);

  const ws = WORKSPACES.find((w) => w.id === activeWorkspaceId) ?? WORKSPACES[0];

  return (
    <header className="flex shrink-0 flex-col border-b border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111116]">
      {/* Primary Compact Bar */}
      <div className="flex h-12 items-center justify-between gap-2 px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Open menu"
            className="rounded-md p-1.5 text-[#71717A] hover:bg-[#F4F4F5] md:hidden dark:text-[#A1A1AA] dark:hover:bg-[#18181B]"
          >
            <Menu className="h-4 w-4" />
          </button>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6366F1]" />
            {activeSprint === 'All Sprints' ? ws.sprint : activeSprint}
          </span>

          {/* Global Search */}
          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A] dark:text-[#A1A1AA]" />
            <input
              type="search"
              value={filters.q}
              onChange={(e) => onSetFilter('q', e.target.value || null)}
              placeholder="Search tasks… (ID, title, label)"
              aria-label="Search tasks"
              className="h-7 w-52 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] pr-2.5 pl-8 text-xs text-[#09090B] placeholder:text-[#71717A] focus:w-64 focus:border-[#6366F1] focus:outline-none lg:w-60 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]"
            />
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5">
          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open command palette"
            className="hidden h-7 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2 text-[11px] text-[#71717A] transition hover:border-[#6366F1] hover:text-[#09090B] lg:inline-flex dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
          >
            <Search className="h-3 w-3" />
            <kbd className="font-mono text-[10px]">⌘K</kbd>
          </button>

          {/* Undo / Redo */}
          <div className="hidden items-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-0.5 sm:inline-flex dark:border-[#27272A] dark:bg-[#18181B]">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="Undo (Cmd+Z / Ctrl+Z)"
              aria-label="Undo last change"
              className="rounded p-1 text-[#52525B] transition hover:bg-white hover:text-[#09090B] disabled:opacity-35 dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-white"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="Redo (Cmd+Shift+Z)"
              aria-label="Redo change"
              className="rounded p-1 text-[#52525B] transition hover:bg-white hover:text-[#09090B] disabled:opacity-35 dark:text-[#A1A1AA] dark:hover:bg-[#27272A] dark:hover:text-white"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Pending Sync Queue Badge */}
          <button
            type="button"
            onClick={() => setQueueDrawerOpen(true)}
            data-testid="sync-queue-btn"
            aria-label="Open sync queue inspector"
            className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2 font-mono text-[11px] font-semibold transition ${
              isSyncing
                ? 'border-[#22D3EE]/50 bg-[#22D3EE]/12 text-[#0891B2] dark:text-[#22D3EE]'
                : pendingSyncCount > 0
                  ? 'border-[#F59E0B]/50 bg-[#F59E0B]/12 text-[#D97706] dark:text-[#F59E0B]'
                  : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#71717A] hover:border-[#6366F1] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]'
            }`}
          >
            <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="tabular-nums">
              {isSyncing && syncProgressLabel
                ? syncProgressLabel
                : `${pendingSyncCount} queued`}
            </span>
          </button>

          {/* Online / Offline Simulation Toggle */}
          <button
            type="button"
            onClick={toggleOnline}
            data-testid="network-toggle-btn"
            aria-pressed={!isOnline}
            title="Toggle simulated offline mode"
            className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold transition ${
              isOnline
                ? 'border-[#10B981]/40 bg-[#10B981]/12 text-[#059669] dark:text-[#10B981]'
                : 'border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#D97706] dark:text-[#F59E0B]'
            }`}
          >
            {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            <span>{isOnline ? 'Online' : 'Offline'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] transition hover:border-[#6366F1] hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Multi-Filter Pill Strip */}
      <div className="flex flex-wrap items-center gap-2 border-t border-[#E4E4E7] bg-[#FAFAFA]/70 px-3 py-1.5 sm:px-4 dark:border-[#27272A] dark:bg-[#0D0D12]">
        <span className="text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
          Filters:
        </span>

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) => onSetFilter('priority', (e.target.value as TaskPriority) || null)}
          className="h-6 rounded border border-[#E4E4E7] bg-white px-2 text-[11px] font-medium text-[#09090B] focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
        >
          <option value="">All Priorities</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_META[p].label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by assignee"
          value={filters.assignee}
          onChange={(e) => onSetFilter('assignee', e.target.value || null)}
          className="h-6 rounded border border-[#E4E4E7] bg-white px-2 text-[11px] font-medium text-[#09090B] focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
        >
          <option value="">All Assignees</option>
          {ASSIGNEES.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by label"
          value={filters.label}
          onChange={(e) => onSetFilter('label', (e.target.value as TaskLabel) || null)}
          className="h-6 rounded border border-[#E4E4E7] bg-white px-2 text-[11px] font-medium text-[#09090B] focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
        >
          <option value="">All Labels</option>
          {TASK_LABELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-6 items-center gap-1 rounded border border-[#6366F1]/35 bg-[#6366F1]/10 px-2 text-[11px] font-medium text-[#4F46E5] hover:bg-[#6366F1]/20 dark:text-[#C7D2FE]"
          >
            <X className="h-3 w-3" />
            Clear ({activeFilterCount})
          </button>
        )}

        <input
          type="search"
          value={filters.q}
          onChange={(e) => onSetFilter('q', e.target.value || null)}
          placeholder="Search…"
          aria-label="Mobile search tasks"
          className="h-6 w-28 rounded border border-[#E4E4E7] bg-white px-2 text-[11px] text-[#09090B] sm:hidden dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
        />
      </div>
    </header>
  );
}
