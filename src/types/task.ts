import { z } from 'zod';

export const TASK_STATUSES = [
  'backlog',
  'todo',
  'in_progress',
  'in_review',
  'done',
] as const;

export const TASK_PRIORITIES = ['high', 'medium', 'low'] as const;

export const TASK_LABELS = [
  'Frontend',
  'Backend',
  'Infra',
  'Security',
  'Performance',
  'UX',
  'Bug',
  'Docs',
] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export type TaskLabel = (typeof TASK_LABELS)[number];

export interface Assignee {
  id: string;
  name: string;
  initials: string;
  role: string;
  color: string;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface ActivityEntry {
  id: string;
  actor: string;
  message: string;
  timestamp: string;
  syncState: 'synced' | 'pending';
}

export interface Task {
  id: string; // e.g., SS-104
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  labels: TaskLabel[];
  storyPoints: number;
  sprint: string;
  dueDate: string; // YYYY-MM-DD
  startDay: number; // 0..27 offset within 4-week sprint roadmap
  durationDays: number; // 1..14
  order: number;
  subtasks: Subtask[];
  activity: ActivityEntry[];
  updatedAt: string;
  createdAt: string;
}

export type SyncMutationType = 'create' | 'update' | 'delete' | 'bulk_update' | 'bulk_delete';

export interface SyncQueueItem {
  id: string;
  type: SyncMutationType;
  taskId: string;
  summary: string;
  payload: Record<string, unknown>;
  createdAt: string;
  attempts: number;
}

export interface Workspace {
  id: string;
  name: string;
  key: string;
  sprint: string;
}

export const WORKSPACES: Workspace[] = [
  { id: 'eng-core', name: 'Core Platform', key: 'SS', sprint: 'Sprint 14' },
  { id: 'sync-engine', name: 'Sync Engine', key: 'SE', sprint: 'Sprint 14' },
  { id: 'design-sys', name: 'Design System', key: 'DS', sprint: 'Sprint 15' },
];

export const SPRINTS = ['All Sprints', 'Sprint 14', 'Sprint 15'] as const;

export const ASSIGNEES: Assignee[] = [
  { id: 'manjeet', name: 'Manjeet Singh', initials: 'MS', role: 'Staff Engineer', color: '#6366F1' },
  { id: 'ananya', name: 'Ananya Rao', initials: 'AR', role: 'Frontend Lead', color: '#22D3EE' },
  { id: 'rohan', name: 'Rohan Kapoor', initials: 'RK', role: 'Backend Engineer', color: '#10B981' },
  { id: 'elena', name: 'Elena Vance', initials: 'EV', role: 'Product Designer', color: '#F59E0B' },
  { id: 'devon', name: 'Devon Brooks', initials: 'DB', role: 'DevOps / SRE', color: '#EC4899' },
];

export const COLUMNS: Array<{
  id: TaskStatus;
  title: string;
  wipLimit: number;
  dotColor: string;
  barColor: string;
}> = [
  { id: 'backlog', title: 'Backlog', wipLimit: 12, dotColor: '#71717A', barColor: '#71717A' },
  { id: 'todo', title: 'Todo', wipLimit: 6, dotColor: '#3B82F6', barColor: '#3B82F6' },
  { id: 'in_progress', title: 'In Progress', wipLimit: 5, dotColor: '#6366F1', barColor: '#6366F1' },
  { id: 'in_review', title: 'In Review', wipLimit: 4, dotColor: '#F59E0B', barColor: '#F59E0B' },
  { id: 'done', title: 'Done', wipLimit: 99, dotColor: '#10B981', barColor: '#10B981' },
];

export const PRIORITY_META: Record<TaskPriority, { label: string; color: string; bg: string; rank: number }> = {
  high: { label: 'High', color: 'text-[#EF4444]', bg: 'bg-[#EF4444]/12 border-[#EF4444]/30', rank: 3 },
  medium: { label: 'Medium', color: 'text-[#F59E0B]', bg: 'bg-[#F59E0B]/12 border-[#F59E0B]/30', rank: 2 },
  low: { label: 'Low', color: 'text-[#10B981]', bg: 'bg-[#10B981]/12 border-[#10B981]/30', rank: 1 },
};

export const STATUS_META: Record<TaskStatus, { label: string; color: string }> = {
  backlog: { label: 'Backlog', color: '#71717A' },
  todo: { label: 'Todo', color: '#3B82F6' },
  in_progress: { label: 'In Progress', color: '#6366F1' },
  in_review: { label: 'In Review', color: '#F59E0B' },
  done: { label: 'Done', color: '#10B981' },
};

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(120),
  description: z.string().trim().max(4000),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  assigneeId: z.string().min(1, 'Select an assignee.'),
  labels: z.array(z.enum(TASK_LABELS)),
  storyPoints: z.number().int().min(1).max(21),
  sprint: z.string().min(1),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format.'),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export function getAssignee(id: string): Assignee {
  return ASSIGNEES.find((a) => a.id === id) ?? ASSIGNEES[0];
}
