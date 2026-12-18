import { memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CheckSquare, Clock } from 'lucide-react';
import { getAssignee, type Task } from '../../types/task';
import { LabelBadge, PriorityBadge } from '../../components/ui/Badge';

interface TaskCardProps {
  task: Task;
  onOpen: (taskId: string) => void;
  isOverlay?: boolean;
}

export const TaskCard = memo(function TaskCard({ task, onOpen, isOverlay = false }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', task },
    disabled: isOverlay,
  });

  const assignee = getAssignee(task.assigneeId);
  const completedSubs = task.subtasks.filter((s) => s.completed).length;
  const hasPendingSync = task.activity.some((a) => a.syncState === 'pending');

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      };

  return (
    <article
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      {...(isOverlay ? {} : attributes)}
      {...(isOverlay ? {} : listeners)}
      data-testid={`task-card-${task.id}`}
      onClick={(e) => {
        if (isDragging) return;
        e.stopPropagation();
        onOpen(task.id);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onOpen(task.id);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${task.id}: ${task.title}`}
      className={`group cursor-grab rounded-lg border p-3 text-left transition-colors active:cursor-grabbing ${
        isOverlay
          ? 'rotate-1 border-[#6366F1] bg-white shadow-2xl dark:bg-[#18181B]'
          : isDragging
            ? 'border-dashed border-[#6366F1]/70 bg-[#6366F1]/5 opacity-45'
            : 'border-[#E4E4E7] bg-white hover:border-[#6366F1]/60 dark:border-[#27272A] dark:bg-[#111116] dark:hover:border-[#3F3F46]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
            {task.id}
          </span>
          {hasPendingSync && (
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]"
              title="Pending offline sync"
            />
          )}
        </div>
        <PriorityBadge priority={task.priority} compact />
      </div>

      <h3 className="mt-1.5 text-[13px] leading-snug font-medium text-[#09090B] group-hover:text-[#4F46E5] dark:text-[#F4F4F5] dark:group-hover:text-white">
        {task.title}
      </h3>

      {task.labels.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1">
          {task.labels.slice(0, 3).map((label) => (
            <LabelBadge key={label} label={label} />
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F4F4F5] pt-2 dark:border-[#1E1E24]">
        <div className="flex items-center gap-2.5 text-[11px] text-[#71717A] tabular-nums dark:text-[#A1A1AA]">
          <span className="rounded bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[10px] font-medium dark:bg-[#18181B]">
            {task.storyPoints}pt
          </span>
          {task.subtasks.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <CheckSquare className="h-3 w-3" />
              {completedSubs}/{task.subtasks.length}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {task.dueDate.slice(5)}
          </span>
        </div>

        <span
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
          style={{ backgroundColor: assignee.color }}
          title={assignee.name}
        >
          {assignee.initials}
        </span>
      </div>
    </article>
  );
});
