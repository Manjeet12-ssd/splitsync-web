import { useState, type FormEvent } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { AlertTriangle, Plus, X } from 'lucide-react';
import type { Task, TaskStatus } from '../../types/task';
import { TaskCard } from './TaskCard';

interface BoardColumnProps {
  id: TaskStatus;
  title: string;
  wipLimit: number;
  dotColor: string;
  tasks: Task[];
  onOpenTask: (taskId: string) => void;
  onQuickAdd: (status: TaskStatus, title: string) => Promise<void>;
}

export function BoardColumn({
  id,
  title,
  wipLimit,
  dotColor,
  tasks,
  onOpenTask,
  onQuickAdd,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `col-${id}`,
    data: { type: 'column', status: id },
  });

  const [adding, setAdding] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const count = tasks.length;
  const isAtWip = wipLimit < 90 && count === wipLimit;
  const isOverWip = wipLimit < 90 && count > wipLimit;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = draftTitle.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      await onQuickAdd(id, trimmed);
      setDraftTitle('');
      setAdding(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      data-testid={`column-${id}`}
      aria-label={`${title} column`}
      className={`flex h-full min-h-[420px] w-[288px] shrink-0 flex-col rounded-xl border transition-colors ${
        isOver
          ? 'border-[#6366F1] bg-[#6366F1]/[0.04]'
          : 'border-[#E4E4E7] bg-[#F4F4F5]/70 dark:border-[#27272A] dark:bg-[#0D0D12]'
      }`}
    >
      {/* Column Header */}
      <header className="flex items-center justify-between gap-2 border-b border-[#E4E4E7] px-3 py-2.5 dark:border-[#27272A]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dotColor }} />
          <h2 className="text-xs font-semibold tracking-tight text-[#09090B] dark:text-[#F4F4F5]">
            {title}
          </h2>
          <span
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
              isOverWip
                ? 'bg-[#EF4444]/15 text-[#EF4444]'
                : isAtWip
                  ? 'bg-[#F59E0B]/15 text-[#F59E0B]'
                  : 'bg-[#E4E4E7]/80 text-[#52525B] dark:bg-[#18181B] dark:text-[#A1A1AA]'
            }`}
            title={
              wipLimit < 90
                ? `WIP Limit: ${count} / ${wipLimit}`
                : `${count} completed`
            }
          >
            {(isOverWip || isAtWip) && <AlertTriangle className="h-2.5 w-2.5" />}
            {wipLimit < 90 ? `${count}/${wipLimit}` : count}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setAdding(true)}
          aria-label={`Quick add task to ${title}`}
          className="rounded p-1 text-[#71717A] transition hover:bg-[#E4E4E7] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </header>

      {/* Droppable List */}
      <div
        ref={setNodeRef}
        className="flex flex-1 flex-col gap-2 overflow-y-auto p-2.5"
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onOpen={onOpenTask} />
          ))}
        </SortableContext>

        {tasks.length === 0 && !adding && (
          <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-[#D4D4D8] p-4 text-center text-[11px] text-[#71717A] dark:border-[#27272A] dark:text-[#71717A]">
            Drop tasks here
          </div>
        )}
      </div>

      {/* Inline Quick Add */}
      <div className="border-t border-[#E4E4E7] p-2 dark:border-[#27272A]">
        {adding ? (
          <form onSubmit={handleSubmit} className="space-y-2">
            <input
              type="text"
              autoFocus
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setAdding(false);
                  setDraftTitle('');
                }
              }}
              placeholder="Task title..."
              className="w-full rounded-md border border-[#6366F1] bg-white px-2.5 py-1.5 text-xs text-[#09090B] placeholder:text-[#71717A] focus:outline-none dark:bg-[#111116] dark:text-[#F4F4F5]"
            />
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setAdding(false);
                  setDraftTitle('');
                }}
                className="rounded px-2 py-1 text-[11px] text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <button
                type="submit"
                disabled={submitting || draftTitle.trim().length < 2}
                className="rounded-md bg-[#6366F1] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#5558E6] disabled:opacity-50"
              >
                Add
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-[#71717A] transition hover:bg-[#E4E4E7]/70 hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add task</span>
          </button>
        )}
      </div>
    </section>
  );
}
