import { beforeEach, describe, expect, it } from 'vitest';
import { db, enqueueMutation, getAllTasks, getSyncQueue, resetWorkspaceData } from '../db/database';
import { filterTasks } from '../hooks/useUrlFilters';
import { useAppStore } from '../store/useAppStore';

describe('SplitSync Dexie DB & Sync Queue', () => {
  beforeEach(async () => {
    await db.tasks.clear();
    await db.syncQueue.clear();
    await db.meta.clear();
  });

  it('seeds exactly 25 engineering tasks on initial hydration', async () => {
    const tasks = await getAllTasks();
    expect(tasks).toHaveLength(25);
    expect(tasks.some((t) => t.id === 'SS-104')).toBe(true);
  });

  it('persists offline mutations in syncQueue and clears on reset', async () => {
    await enqueueMutation({
      type: 'update',
      taskId: 'SS-101',
      summary: 'Moved SS-101 → done',
      payload: { status: 'done' },
    });

    const queue = await getSyncQueue();
    expect(queue).toHaveLength(1);
    expect(queue[0].taskId).toBe('SS-101');

    await resetWorkspaceData();
    expect(await getSyncQueue()).toHaveLength(0);
    expect(await getAllTasks()).toHaveLength(25);
  });
});

describe('SplitSync Zustand Undo/Redo & Filtering', () => {
  beforeEach(() => {
    useAppStore.getState().clearHistory();
  });

  it('pushes snapshots and supports undo/redo cleanly', async () => {
    const initial = await getAllTasks();
    const modified = initial.map((t) => (t.id === 'SS-101' ? { ...t, status: 'done' as const } : t));

    useAppStore.getState().pushHistory(initial);
    const undone = useAppStore.getState().popUndo(modified);
    expect(undone?.find((t) => t.id === 'SS-101')?.status).toBe('in_progress');

    const redone = useAppStore.getState().popRedo(undone ?? []);
    expect(redone?.find((t) => t.id === 'SS-101')?.status).toBe('done');
  });

  it('filters tasks by query, priority, and sprint', async () => {
    const tasks = await getAllTasks();
    const filtered = filterTasks(
      tasks,
      { q: 'auth', priority: 'high', status: '', assignee: '', label: '', task: null },
      'Sprint 14',
    );
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((t) => t.priority === 'high' && t.sprint === 'Sprint 14')).toBe(true);
  });
});
