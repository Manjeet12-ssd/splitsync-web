import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import {
  ASSIGNEES,
  COLUMNS,
  PRIORITY_META,
  SPRINTS,
  TASK_LABELS,
  TASK_PRIORITIES,
  createTaskSchema,
  type CreateTaskInput,
  type TaskLabel,
} from '../../types/task';
import { useAppStore } from '../../store/useAppStore';

interface CreateTaskModalProps {
  onCreate: (input: CreateTaskInput) => Promise<void>;
}

export function CreateTaskModal({ onCreate }: CreateTaskModalProps) {
  const open = useAppStore((s) => s.createModalOpen);
  const defaultStatus = useAppStore((s) => s.createModalDefaultStatus);
  const close = useAppStore((s) => s.closeCreateModal);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskInput>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: defaultStatus,
      priority: 'medium',
      assigneeId: 'manjeet',
      labels: ['Frontend'],
      storyPoints: 3,
      sprint: 'Sprint 14',
      dueDate: '2026-12-28',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: '',
        description: '',
        status: defaultStatus,
        priority: 'medium',
        assigneeId: 'manjeet',
        labels: ['Frontend'],
        storyPoints: 3,
        sprint: 'Sprint 14',
        dueDate: '2026-12-28',
      });
    }
  }, [defaultStatus, open, reset]);

  if (!open) return null;

  const selectedLabels = watch('labels') ?? [];
  const toggleLabel = (label: TaskLabel) => {
    const exists = selectedLabels.includes(label);
    setValue(
      'labels',
      exists ? selectedLabels.filter((l) => l !== label) : [...selectedLabels, label],
    );
  };

  const onSubmit = async (data: CreateTaskInput) => {
    await onCreate(data);
    close();
  };

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
        onClick={close}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create new task"
        className="relative z-10 w-full max-w-lg rounded-xl border border-[#E4E4E7] bg-white shadow-2xl dark:border-[#27272A] dark:bg-[#111116]"
      >
        <header className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3 dark:border-[#27272A]">
          <h2 className="font-display text-sm font-bold text-[#09090B] dark:text-[#F4F4F5]">
            New Engineering Task
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close modal"
            className="rounded p-1 text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA]">
              Title
            </label>
            <input
              type="text"
              autoFocus
              placeholder="Implement optimistic retry backoff..."
              {...register('title')}
              className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#09090B] focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
            />
            {errors.title && (
              <p className="mt-1 text-[11px] text-[#EF4444]">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA]">
              Description (Markdown supported)
            </label>
            <textarea
              rows={3}
              placeholder="Acceptance criteria, links, or code snippets..."
              {...register('description')}
              className="w-full resize-none rounded-md border border-[#E4E4E7] bg-white px-3 py-2 font-mono text-xs text-[#09090B] focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-[11px]">
              <span className="font-semibold text-[#71717A] dark:text-[#A1A1AA]">Status</span>
              <select
                {...register('status')}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-[11px]">
              <span className="font-semibold text-[#71717A] dark:text-[#A1A1AA]">Priority</span>
              <select
                {...register('priority')}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_META[p].label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-[11px]">
              <span className="font-semibold text-[#71717A] dark:text-[#A1A1AA]">Assignee</span>
              <select
                {...register('assigneeId')}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
              >
                {ASSIGNEES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-[11px]">
              <span className="font-semibold text-[#71717A] dark:text-[#A1A1AA]">Sprint</span>
              <select
                {...register('sprint')}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
              >
                {SPRINTS.filter((s) => s !== 'All Sprints').map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-[11px]">
              <span className="font-semibold text-[#71717A] dark:text-[#A1A1AA]">Story Points</span>
              <input
                type="number"
                min={1}
                max={21}
                {...register('storyPoints', { valueAsNumber: true })}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 font-mono text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
              />
            </label>

            <label className="space-y-1 text-[11px]">
              <span className="font-semibold text-[#71717A] dark:text-[#A1A1AA]">Due Date</span>
              <input
                type="date"
                {...register('dueDate')}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1.5 font-mono text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-semibold text-[#71717A] dark:text-[#A1A1AA]">
              Labels
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TASK_LABELS.map((label) => {
                const active = selectedLabels.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => toggleLabel(label)}
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${
                      active
                        ? 'border-[#6366F1] bg-[#6366F1]/15 text-[#4F46E5] dark:text-[#C7D2FE]'
                        : 'border-[#E4E4E7] text-[#71717A] dark:border-[#27272A] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <footer className="flex justify-end gap-2 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
            <button
              type="button"
              onClick={close}
              className="rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-[#6366F1] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5558E6] disabled:opacity-50"
            >
              Create Task
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
