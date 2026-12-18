import { useCallback, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  db,
  enqueueMutation,
  getAllTasks,
  getNextTaskId,
  getSyncQueue,
  replaceAllTasksSnapshot,
  resetWorkspaceData,
} from '../db/database';
import { useAppStore } from '../store/useAppStore';
import type {
  ActivityEntry,
  CreateTaskInput,
  SyncMutationType,
  SyncQueueItem,
  Task,
  TaskStatus,
} from '../types/task';

export const TASKS_QUERY_KEY = ['tasks'] as const;
export const QUEUE_QUERY_KEY = ['sync-queue'] as const;

function makeActivity(message: string, syncState: 'synced' | 'pending', actor = 'Manjeet Singh'): ActivityEntry {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor,
    message,
    timestamp: new Date().toISOString(),
    syncState,
  };
}

function randomLatencyMs(): number {
  return 300 + Math.floor(Math.random() * 500);
}

export function useTasksQuery() {
  return useQuery<Task[]>({
    queryKey: TASKS_QUERY_KEY,
    queryFn: getAllTasks,
    staleTime: Infinity,
  });
}

export function useSyncQueueQuery() {
  return useQuery<SyncQueueItem[]>({
    queryKey: QUEUE_QUERY_KEY,
    queryFn: getSyncQueue,
    staleTime: Infinity,
  });
}

export function useSyncEngine() {
  const queryClient = useQueryClient();
  const isOnline = useAppStore((s) => s.isOnline);
  const setSyncState = useAppStore((s) => s.setSyncState);
  const pushHistory = useAppStore((s) => s.pushHistory);
  const popUndo = useAppStore((s) => s.popUndo);
  const popRedo = useAppStore((s) => s.popRedo);
  const clearHistory = useAppStore((s) => s.clearHistory);
  const addToast = useAppStore((s) => s.addToast);

  const replayingRef = useRef(false);

  const getCurrentTasks = useCallback((): Task[] => {
    return queryClient.getQueryData<Task[]>(TASKS_QUERY_KEY) ?? [];
  }, [queryClient]);

  const recordMutation = useCallback(
    async (
      type: SyncMutationType,
      taskId: string,
      summary: string,
      payload: Record<string, unknown>,
    ) => {
      if (!useAppStore.getState().isOnline) {
        await enqueueMutation({ type, taskId, summary, payload });
        await queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEY });
      }
    },
    [queryClient],
  );

  // Replay queued offline mutations automatically when returning Online
  const flushSyncQueue = useCallback(async () => {
    if (replayingRef.current) return;
    const queue = await getSyncQueue();
    if (queue.length === 0) return;

    replayingRef.current = true;
    const total = queue.length;
    setSyncState(true, `Syncing ${total} change${total > 1 ? 's' : ''}...`);
    addToast({
      key: 'sync-progress',
      title: `Syncing ${total} change${total > 1 ? 's' : ''}...`,
      description: 'Replaying offline queue from IndexedDB.',
      tone: 'info',
    });

    try {
      for (let i = 0; i < queue.length; i++) {
        if (!useAppStore.getState().isOnline) break;
        const item = queue[i];
        setSyncState(true, `Syncing ${i + 1}/${total}...`);
        await new Promise((resolve) => setTimeout(resolve, randomLatencyMs()));
        await db.syncQueue.delete(item.id);
        await queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEY });
      }

      // Mark pending activity entries as synced after queue resolves
      const remaining = await getSyncQueue();
      if (remaining.length === 0) {
        const current = getCurrentTasks().map((task) => ({
          ...task,
          activity: task.activity.map((a) =>
            a.syncState === 'pending' ? { ...a, syncState: 'synced' as const } : a,
          ),
        }));
        await replaceAllTasksSnapshot(current);
        queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, current);

        addToast({
          key: 'sync-progress',
          title: 'All changes synced',
          description: `Replayed ${total} queued mutation${total > 1 ? 's' : ''} successfully.`,
          tone: 'success',
        });
      }
    } finally {
      replayingRef.current = false;
      setSyncState(false, null);
      await queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEY });
    }
  }, [addToast, getCurrentTasks, queryClient, setSyncState]);

  useEffect(() => {
    if (isOnline) {
      void flushSyncQueue();
    }
  }, [isOnline, flushSyncQueue]);

  // Create Task (optimistic)
  const createTask = useCallback(
    async (input: CreateTaskInput): Promise<Task> => {
      const current = getCurrentTasks();
      pushHistory(current);

      const id = await getNextTaskId('SS');
      const now = new Date().toISOString();
      const online = useAppStore.getState().isOnline;
      const columnTasks = current.filter((t) => t.status === input.status);

      const task: Task = {
        id,
        title: input.title,
        description: input.description ?? '',
        status: input.status,
        priority: input.priority,
        assigneeId: input.assigneeId,
        labels: input.labels,
        storyPoints: input.storyPoints,
        sprint: input.sprint,
        dueDate: input.dueDate,
        startDay: input.sprint === 'Sprint 15' ? 14 : 4,
        durationDays: Math.min(7, Math.max(2, input.storyPoints)),
        order: columnTasks.length,
        subtasks: [],
        activity: [
          makeActivity(`created ${id} in ${input.sprint}`, online ? 'synced' : 'pending'),
        ],
        createdAt: now,
        updatedAt: now,
      };

      const next = [...current, task];
      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, next);
      await db.tasks.put(task);
      await recordMutation('create', id, `Created ${id}: "${task.title}"`, { status: task.status });

      addToast({
        key: `create-${id}`,
        title: online ? `Created ${id}` : `Saved ${id} offline`,
        description: online ? task.title : 'Queued for sync when back online.',
        tone: online ? 'success' : 'warning',
      });
      return task;
    },
    [addToast, getCurrentTasks, pushHistory, queryClient, recordMutation],
  );

  // Update Task (optimistic)
  const updateTask = useCallback(
    async (taskId: string, patch: Partial<Task>, activityMessage?: string) => {
      const current = getCurrentTasks();
      const existing = current.find((t) => t.id === taskId);
      if (!existing) return;

      pushHistory(current);
      const online = useAppStore.getState().isOnline;
      const now = new Date().toISOString();
      const updated: Task = {
        ...existing,
        ...patch,
        updatedAt: now,
        activity: activityMessage
          ? [...existing.activity, makeActivity(activityMessage, online ? 'synced' : 'pending')]
          : existing.activity,
      };

      const next = current.map((t) => (t.id === taskId ? updated : t));
      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, next);
      await db.tasks.put(updated);
      await recordMutation(
        'update',
        taskId,
        activityMessage ? `${taskId}: ${activityMessage}` : `Updated ${taskId}`,
        patch as Record<string, unknown>,
      );
    },
    [getCurrentTasks, pushHistory, queryClient, recordMutation],
  );

  // Move / Reorder Task (Kanban DnD optimistic)
  const moveTask = useCallback(
    async (taskId: string, targetStatus: TaskStatus, targetIndex: number) => {
      const current = getCurrentTasks();
      const task = current.find((t) => t.id === taskId);
      if (!task) return;

      pushHistory(current);
      const online = useAppStore.getState().isOnline;
      const now = new Date().toISOString();
      const statusChanged = task.status !== targetStatus;

      const othersInTarget = current
        .filter((t) => t.id !== taskId && t.status === targetStatus)
        .sort((a, b) => a.order - b.order);

      const clampedIndex = Math.max(0, Math.min(targetIndex, othersInTarget.length));
      const movedTask: Task = {
        ...task,
        status: targetStatus,
        updatedAt: now,
        activity: statusChanged
          ? [
              ...task.activity,
              makeActivity(
                `moved from ${task.status.replace('_', ' ')} to ${targetStatus.replace('_', ' ')}`,
                online ? 'synced' : 'pending',
              ),
            ]
          : task.activity,
      };

      othersInTarget.splice(clampedIndex, 0, movedTask);
      const reindexedMap = new Map<string, Task>();
      othersInTarget.forEach((t, idx) => {
        reindexedMap.set(t.id, { ...t, order: idx });
      });

      const next = current.map((t) => reindexedMap.get(t.id) ?? t);
      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, next);
      await db.tasks.bulkPut(Array.from(reindexedMap.values()));

      if (statusChanged) {
        await recordMutation(
          'update',
          taskId,
          `Moved ${taskId} → ${targetStatus.replace('_', ' ')}`,
          { status: targetStatus, order: clampedIndex },
        );
      }
    },
    [getCurrentTasks, pushHistory, queryClient, recordMutation],
  );

  // Delete Task (optimistic)
  const deleteTask = useCallback(
    async (taskId: string) => {
      const current = getCurrentTasks();
      const existing = current.find((t) => t.id === taskId);
      if (!existing) return;

      pushHistory(current);
      const online = useAppStore.getState().isOnline;
      const next = current.filter((t) => t.id !== taskId);
      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, next);
      await db.tasks.delete(taskId);
      await recordMutation('delete', taskId, `Deleted ${taskId}`, { title: existing.title });

      addToast({
        key: `delete-${taskId}`,
        title: `Deleted ${taskId}`,
        description: online ? 'Press Cmd+Z / Ctrl+Z to undo.' : 'Queued offline · Cmd+Z to undo.',
        tone: 'info',
      });
    },
    [addToast, getCurrentTasks, pushHistory, queryClient, recordMutation],
  );

  // Bulk Update (List view floating bar)
  const bulkUpdateTasks = useCallback(
    async (ids: string[], patch: Partial<Task>, summaryLabel: string) => {
      if (ids.length === 0) return;
      const current = getCurrentTasks();
      pushHistory(current);
      const online = useAppStore.getState().isOnline;
      const idSet = new Set(ids);
      const now = new Date().toISOString();

      const updatedList: Task[] = [];
      const next = current.map((t) => {
        if (!idSet.has(t.id)) return t;
        const u: Task = {
          ...t,
          ...patch,
          updatedAt: now,
          activity: [...t.activity, makeActivity(summaryLabel, online ? 'synced' : 'pending')],
        };
        updatedList.push(u);
        return u;
      });

      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, next);
      await db.tasks.bulkPut(updatedList);
      await recordMutation(
        'bulk_update',
        ids[0],
        `Bulk updated ${ids.length} tasks (${summaryLabel})`,
        { ids, patch },
      );

      addToast({
        key: 'bulk-action',
        title: `Updated ${ids.length} task${ids.length > 1 ? 's' : ''}`,
        description: summaryLabel,
        tone: online ? 'success' : 'warning',
      });
    },
    [addToast, getCurrentTasks, pushHistory, queryClient, recordMutation],
  );

  // Bulk Delete
  const bulkDeleteTasks = useCallback(
    async (ids: string[]) => {
      if (ids.length === 0) return;
      const current = getCurrentTasks();
      pushHistory(current);
      const online = useAppStore.getState().isOnline;
      const idSet = new Set(ids);
      const next = current.filter((t) => !idSet.has(t.id));

      queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, next);
      await db.tasks.bulkDelete(ids);
      await recordMutation('bulk_delete', ids[0], `Deleted ${ids.length} tasks`, { ids });

      addToast({
        key: 'bulk-action',
        title: `Deleted ${ids.length} task${ids.length > 1 ? 's' : ''}`,
        description: online ? 'Press Cmd+Z to undo.' : 'Queued offline · Cmd+Z to undo.',
        tone: 'info',
      });
    },
    [addToast, getCurrentTasks, pushHistory, queryClient, recordMutation],
  );

  // Undo / Redo
  const undo = useCallback(async () => {
    const current = getCurrentTasks();
    const prev = popUndo(current);
    if (!prev) return;
    queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, prev);
    await replaceAllTasksSnapshot(prev);
    addToast({ key: 'history', title: 'Undid last change', tone: 'info' });
  }, [addToast, getCurrentTasks, popUndo, queryClient]);

  const redo = useCallback(async () => {
    const current = getCurrentTasks();
    const next = popRedo(current);
    if (!next) return;
    queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, next);
    await replaceAllTasksSnapshot(next);
    addToast({ key: 'history', title: 'Redid change', tone: 'info' });
  }, [addToast, getCurrentTasks, popRedo, queryClient]);

  const resetSeed = useCallback(async () => {
    const fresh = await resetWorkspaceData();
    clearHistory();
    queryClient.setQueryData<Task[]>(TASKS_QUERY_KEY, fresh);
    await queryClient.invalidateQueries({ queryKey: QUEUE_QUERY_KEY });
    addToast({
      key: 'reset',
      title: 'Workspace reset',
      description: 'Restored 25 seeded engineering tasks.',
      tone: 'success',
    });
  }, [addToast, clearHistory, queryClient]);

  return {
    createTask,
    updateTask,
    moveTask,
    deleteTask,
    bulkUpdateTasks,
    bulkDeleteTasks,
    undo,
    redo,
    flushSyncQueue,
    resetSeed,
  };
}
