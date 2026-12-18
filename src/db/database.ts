import Dexie, { type EntityTable } from 'dexie';
import type { SyncQueueItem, Task } from '../types/task';
import { createSeedTasks } from './seedData';

interface MetaRecord {
  key: string;
  value: string;
}

class SplitSyncDatabase extends Dexie {
  tasks!: EntityTable<Task, 'id'>;
  syncQueue!: EntityTable<SyncQueueItem, 'id'>;
  meta!: EntityTable<MetaRecord, 'key'>;

  constructor() {
    super('splitsync-db');
    this.version(1).stores({
      tasks: 'id, status, priority, assigneeId, sprint, order, updatedAt',
      syncQueue: 'id, type, taskId, createdAt',
      meta: 'key',
    });
  }
}

export const db = new SplitSyncDatabase();

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const existingCount = await db.tasks.count();
    const seededFlag = await db.meta.get('seeded_v1');

    if (existingCount === 0 && !seededFlag) {
      const tasks = createSeedTasks();
      await db.transaction('rw', db.tasks, db.meta, async () => {
        await db.tasks.bulkPut(tasks);
        await db.meta.put({ key: 'seeded_v1', value: new Date().toISOString() });
        await db.meta.put({ key: 'next_seq', value: '126' });
      });
    }
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}

export async function getAllTasks(): Promise<Task[]> {
  await ensureSeeded();
  const tasks = await db.tasks.toArray();
  return tasks.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

export async function getNextTaskId(prefix = 'SS'): Promise<string> {
  const meta = await db.meta.get('next_seq');
  const next = meta ? Number.parseInt(meta.value, 10) : 126;
  await db.meta.put({ key: 'next_seq', value: String(next + 1) });
  return `${prefix}-${next}`;
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  return db.syncQueue.orderBy('createdAt').toArray();
}

export async function enqueueMutation(item: Omit<SyncQueueItem, 'id' | 'createdAt' | 'attempts'>): Promise<SyncQueueItem> {
  const record: SyncQueueItem = {
    ...item,
    id: `mut-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    attempts: 0,
  };
  await db.syncQueue.put(record);
  return record;
}

export async function replaceAllTasksSnapshot(tasks: Task[]): Promise<void> {
  await db.transaction('rw', db.tasks, async () => {
    await db.tasks.clear();
    await db.tasks.bulkPut(tasks);
  });
}

export async function resetWorkspaceData(): Promise<Task[]> {
  const fresh = createSeedTasks();
  await db.transaction('rw', db.tasks, db.syncQueue, db.meta, async () => {
    await db.tasks.clear();
    await db.syncQueue.clear();
    await db.tasks.bulkPut(fresh);
    await db.meta.put({ key: 'seeded_v1', value: new Date().toISOString() });
    await db.meta.put({ key: 'next_seq', value: '126' });
  });
  return fresh;
}
