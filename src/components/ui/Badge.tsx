import { AlertCircle, ArrowDown, Minus } from 'lucide-react';
import { PRIORITY_META, STATUS_META, type TaskPriority, type TaskStatus } from '../../types/task';

export function PriorityBadge({ priority, compact = false }: { priority: TaskPriority; compact?: boolean }) {
  const meta = PRIORITY_META[priority];
  const Icon = priority === 'high' ? AlertCircle : priority === 'medium' ? Minus : ArrowDown;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${meta.bg} ${meta.color}`}
      title={`Priority: ${meta.label}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {!compact && <span>{meta.label}</span>}
    </span>
  );
}

export function StatusPill({ status }: { status: TaskStatus }) {
  const meta = STATUS_META[status];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2 py-0.5 text-[11px] font-medium text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]">
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.label}
    </span>
  );
}

export function LabelBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 text-[10px] font-medium text-[#52525B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
      {label}
    </span>
  );
}
