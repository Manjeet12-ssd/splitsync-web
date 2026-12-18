import { create } from 'zustand';
import type { Task, TaskStatus } from '../types/task';

export interface ToastMessage {
  id: string;
  key?: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

interface HistoryState {
  past: Task[][];
  future: Task[][];
}

interface AppStore extends HistoryState {
  theme: 'dark' | 'light';
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  activeWorkspaceId: string;
  activeSprint: string;
  isOnline: boolean;
  isSyncing: boolean;
  syncProgressLabel: string | null;
  commandOpen: boolean;
  queueDrawerOpen: boolean;
  createModalOpen: boolean;
  createModalDefaultStatus: TaskStatus;
  toasts: ToastMessage[];

  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setWorkspace: (id: string) => void;
  setActiveSprint: (sprint: string) => void;
  setOnline: (online: boolean) => void;
  toggleOnline: () => void;
  setSyncState: (syncing: boolean, label?: string | null) => void;
  setCommandOpen: (open: boolean) => void;
  setQueueDrawerOpen: (open: boolean) => void;
  openCreateModal: (defaultStatus?: TaskStatus) => void;
  closeCreateModal: () => void;

  pushHistory: (snapshot: Task[]) => void;
  popUndo: (currentSnapshot: Task[]) => Task[] | null;
  popRedo: (currentSnapshot: Task[]) => Task[] | null;
  clearHistory: () => void;

  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const MAX_HISTORY = 25;

function cloneTasks(tasks: Task[]): Task[] {
  return JSON.parse(JSON.stringify(tasks)) as Task[];
}

export const useAppStore = create<AppStore>((set, get) => ({
  theme:
    typeof window !== 'undefined' && localStorage.getItem('ss-theme') === 'light'
      ? 'light'
      : 'dark',
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  activeWorkspaceId: 'eng-core',
  activeSprint: 'All Sprints',
  isOnline: true,
  isSyncing: false,
  syncProgressLabel: null,
  commandOpen: false,
  queueDrawerOpen: false,
  createModalOpen: false,
  createModalDefaultStatus: 'todo',
  past: [],
  future: [],
  toasts: [],

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      document.documentElement.dataset.theme = theme;
      localStorage.setItem('ss-theme', theme);
    }
    set({ theme });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
  setWorkspace: (id) => set({ activeWorkspaceId: id }),
  setActiveSprint: (sprint) => set({ activeSprint: sprint }),
  setOnline: (online) => set({ isOnline: online }),
  toggleOnline: () => set((s) => ({ isOnline: !s.isOnline })),
  setSyncState: (syncing, label = null) => set({ isSyncing: syncing, syncProgressLabel: label }),
  setCommandOpen: (open) => set({ commandOpen: open }),
  setQueueDrawerOpen: (open) => set({ queueDrawerOpen: open }),
  openCreateModal: (defaultStatus = 'todo') =>
    set({ createModalOpen: true, createModalDefaultStatus: defaultStatus }),
  closeCreateModal: () => set({ createModalOpen: false }),

  pushHistory: (snapshot) =>
    set((state) => ({
      past: [...state.past.slice(-(MAX_HISTORY - 1)), cloneTasks(snapshot)],
      future: [],
    })),

  popUndo: (currentSnapshot) => {
    const { past, future } = get();
    if (past.length === 0) return null;
    const previous = past[past.length - 1];
    set({
      past: past.slice(0, -1),
      future: [cloneTasks(currentSnapshot), ...future.slice(0, MAX_HISTORY - 1)],
    });
    return previous;
  },

  popRedo: (currentSnapshot) => {
    const { past, future } = get();
    if (future.length === 0) return null;
    const next = future[0];
    set({
      past: [...past.slice(-(MAX_HISTORY - 1)), cloneTasks(currentSnapshot)],
      future: future.slice(1),
    });
    return next;
  },

  clearHistory: () => set({ past: [], future: [] }),

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => {
      // Coalesce duplicate notifications when a key matches (SS-106 fix!)
      const filtered = toast.key ? state.toasts.filter((t) => t.key !== toast.key) : state.toasts;
      return { toasts: [...filtered.slice(-3), { ...toast, id }] };
    });
    setTimeout(() => {
      get().dismissToast(id);
    }, 3400);
  },

  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));
