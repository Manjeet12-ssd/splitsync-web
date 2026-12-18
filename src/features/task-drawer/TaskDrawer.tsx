import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckSquare,
  Eye,
  Pencil,
  Plus,
  Trash2,
  X,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  ASSIGNEES,
  COLUMNS,
  PRIORITY_META,
  SPRINTS,
  TASK_LABELS,
  TASK_PRIORITIES,
  type Task,
  type TaskLabel,
  type TaskPriority,
  type TaskStatus,
} from '../../types/task';
import { SafeMarkdown } from '../../components/ui/SafeMarkdown';

interface TaskDrawerProps {
  task: Task | null;
  onClose: () => void;
  onUpdate: (taskId: string, patch: Partial<Task>, activityMsg?: string) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}

export function TaskDrawer({ task, onClose, onUpdate, onDelete }: TaskDrawerProps) {
  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [descMode, setDescMode] = useState<'preview' | 'edit'>('preview');
  const [newSubtask, setNewSubtask] = useState('');

  useEffect(() => {
    if (task) {
      setTitleDraft(task.title);
      setDescDraft(task.description);
      setDescMode('preview');
    }
  }, [task?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!task) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [onClose, task]);

  if (!task) return null;

  const completedSubs = task.subtasks.filter((s) => s.completed).length;
  const subPct = task.subtasks.length > 0 ? Math.round((completedSubs / task.subtasks.length) * 100) : 0;

  const handleSaveTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== task.title) {
      void onUpdate(task.id, { title: trimmed }, 'updated task title');
    } else {
      setTitleDraft(task.title);
    }
  };

  const handleSaveDescription = () => {
    if (descDraft !== task.description) {
      void onUpdate(task.id, { description: descDraft }, 'updated description');
    }
    setDescMode('preview');
  };

  const toggleLabel = (label: TaskLabel) => {
    const has = task.labels.includes(label);
    const next = has ? task.labels.filter((l) => l !== label) : [...task.labels, label];
    void onUpdate(task.id, { labels: next }, `${has ? 'removed' : 'added'} label ${label}`);
  };

  const toggleSubtask = (subId: string) => {
    const target = task.subtasks.find((s) => s.id === subId);
    const next = task.subtasks.map((s) =>
      s.id === subId ? { ...s, completed: !s.completed } : s,
    );
    void onUpdate(
      task.id,
      { subtasks: next },
      `${target?.completed ? 'reopened' : 'completed'} subtask "${target?.title ?? ''}"`,
    );
  };

  const handleAddSubtask = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newSubtask.trim();
    if (!trimmed) return;
    const next = [
      ...task.subtasks,
      { id: `${task.id}-sub-${Date.now()}`, title: trimmed, completed: false },
    ];
    void onUpdate(task.id, { subtasks: next }, `added subtask "${trimmed}"`);
    setNewSubtask('');
  };

  const removeSubtask = (subId: string) => {
    const next = task.subtasks.filter((s) => s.id !== subId);
    void onUpdate(task.id, { subtasks: next }, 'removed a subtask');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Task details for ${task.id}`}
        data-testid="task-drawer"
        className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#E4E4E7] bg-white shadow-2xl dark:border-[#27272A] dark:bg-[#111116]"
      >
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3 dark:border-[#27272A]">
          <div className="flex items-center gap-2">
            <span className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-2 py-0.5 font-mono text-xs font-semibold text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#22D3EE]">
              {task.id}
            </span>
            <span className="text-[11px] text-[#71717A] dark:text-[#A1A1AA]">{task.sprint}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                void onDelete(task.id);
                onClose();
              }}
              aria-label={`Delete ${task.id}`}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#EF4444] transition hover:bg-[#EF4444]/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Delete</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close task drawer"
              className="rounded-md p-1.5 text-[#71717A] transition hover:bg-[#F4F4F5] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Editable Title */}
          <div>
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={handleSaveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              aria-label="Task title"
              className="w-full rounded-md border border-transparent bg-transparent font-display text-lg font-bold text-[#09090B] focus:border-[#6366F1] focus:bg-[#FAFAFA] focus:px-2 focus:py-1 focus:outline-none dark:text-[#F4F4F5] dark:focus:bg-[#18181B]"
            />
          </div>

          {/* Properties Grid */}
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs sm:grid-cols-3 dark:border-[#27272A] dark:bg-[#0D0D12]">
            <label className="space-y-1">
              <span className="block text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                Status
              </span>
              <select
                value={task.status}
                onChange={(e) => {
                  const status = e.target.value as TaskStatus;
                  void onUpdate(task.id, { status }, `moved to ${status.replace('_', ' ')}`);
                }}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                Priority
              </span>
              <select
                value={task.priority}
                onChange={(e) => {
                  const priority = e.target.value as TaskPriority;
                  void onUpdate(task.id, { priority }, `set priority to ${priority}`);
                }}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_META[p].label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                Assignee
              </span>
              <select
                value={task.assigneeId}
                onChange={(e) => {
                  const assigneeId = e.target.value;
                  const person = ASSIGNEES.find((a) => a.id === assigneeId);
                  void onUpdate(task.id, { assigneeId }, `assigned to ${person?.name ?? assigneeId}`);
                }}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
              >
                {ASSIGNEES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                Sprint
              </span>
              <select
                value={task.sprint}
                onChange={(e) => void onUpdate(task.id, { sprint: e.target.value }, `moved to ${e.target.value}`)}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
              >
                {SPRINTS.filter((s) => s !== 'All Sprints').map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                Points
              </span>
              <input
                type="number"
                min={1}
                max={21}
                value={task.storyPoints}
                onChange={(e) => {
                  const pts = Math.max(1, Math.min(21, Number(e.target.value) || 1));
                  void onUpdate(task.id, { storyPoints: pts });
                }}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1 font-mono text-xs text-[#09090B] tabular-nums dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
              />
            </label>

            <label className="space-y-1">
              <span className="block text-[10px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                Due Date
              </span>
              <input
                type="date"
                value={task.dueDate}
                onChange={(e) => void onUpdate(task.id, { dueDate: e.target.value })}
                className="w-full rounded-md border border-[#E4E4E7] bg-white px-2 py-1 font-mono text-xs text-[#09090B] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
              />
            </label>
          </div>

          {/* Labels */}
          <div className="space-y-2">
            <h3 className="text-[11px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
              Labels
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {TASK_LABELS.map((label) => {
                const active = task.labels.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleLabel(label)}
                    className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                      active
                        ? 'border-[#6366F1] bg-[#6366F1]/15 text-[#4F46E5] dark:text-[#C7D2FE]'
                        : 'border-[#E4E4E7] bg-white text-[#71717A] hover:border-[#A1A1AA] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Markdown Description Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                Description (Markdown)
              </h3>
              <div className="inline-flex rounded-md border border-[#E4E4E7] bg-[#F4F4F5] p-0.5 dark:border-[#27272A] dark:bg-[#18181B]">
                <button
                  type="button"
                  onClick={() => setDescMode('preview')}
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                    descMode === 'preview'
                      ? 'bg-white text-[#09090B] shadow-sm dark:bg-[#27272A] dark:text-[#F4F4F5]'
                      : 'text-[#71717A] dark:text-[#A1A1AA]'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => setDescMode('edit')}
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium ${
                    descMode === 'edit'
                      ? 'bg-white text-[#09090B] shadow-sm dark:bg-[#27272A] dark:text-[#F4F4F5]'
                      : 'text-[#71717A] dark:text-[#A1A1AA]'
                  }`}
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
              </div>
            </div>

            {descMode === 'edit' ? (
              <div className="space-y-2">
                <textarea
                  rows={6}
                  value={descDraft}
                  onChange={(e) => setDescDraft(e.target.value)}
                  placeholder="Write Markdown notes, **bold**, `code`, - checklists..."
                  className="w-full rounded-lg border border-[#6366F1] bg-white p-3 font-mono text-xs leading-relaxed text-[#09090B] focus:outline-none dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDescDraft(task.description);
                      setDescMode('preview');
                    }}
                    className="rounded-md px-2.5 py-1 text-xs text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDescription}
                    className="rounded-md bg-[#6366F1] px-3 py-1 text-xs font-semibold text-white hover:bg-[#5558E6]"
                  >
                    Save Markdown
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setDescMode('edit')}
                className="min-h-[72px] cursor-text rounded-lg border border-[#E4E4E7] bg-[#FAFAFA] p-3 hover:border-[#6366F1]/50 dark:border-[#27272A] dark:bg-[#0D0D12]"
              >
                <SafeMarkdown content={task.description} />
              </div>
            )}
          </div>

          {/* Subtasks Checklist */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                <CheckSquare className="h-3.5 w-3.5" />
                Subtasks ({completedSubs}/{task.subtasks.length})
              </h3>
              <span className="font-mono text-[11px] text-[#71717A] tabular-nums dark:text-[#A1A1AA]">
                {subPct}%
              </span>
            </div>

            {task.subtasks.length > 0 && (
              <div className="h-1.5 overflow-hidden rounded-full bg-[#E4E4E7] dark:bg-[#27272A]">
                <div
                  className="h-full rounded-full bg-[#10B981] transition-all duration-200"
                  style={{ width: `${subPct}%` }}
                />
              </div>
            )}

            <div className="space-y-1.5">
              {task.subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="group flex items-center justify-between gap-2 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 dark:border-[#27272A] dark:bg-[#18181B]/60"
                >
                  <label className="flex flex-1 cursor-pointer items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => toggleSubtask(sub.id)}
                      className="h-3.5 w-3.5 rounded accent-[#10B981]"
                    />
                    <span
                      className={
                        sub.completed
                          ? 'text-[#71717A] line-through dark:text-[#71717A]'
                          : 'text-[#09090B] dark:text-[#F4F4F5]'
                      }
                    >
                      {sub.title}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => removeSubtask(sub.id)}
                    aria-label={`Remove subtask ${sub.title}`}
                    className="rounded p-0.5 text-[#71717A] opacity-0 transition group-hover:opacity-100 hover:text-[#EF4444]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSubtask} className="flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add subtask..."
                className="flex-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-[#09090B] placeholder:text-[#71717A] focus:border-[#6366F1] focus:outline-none dark:border-[#27272A] dark:bg-[#0D0D12] dark:text-[#F4F4F5]"
              />
              <button
                type="submit"
                disabled={!newSubtask.trim()}
                className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-[#F4F4F5] px-2.5 py-1.5 text-xs font-medium text-[#09090B] hover:border-[#6366F1] disabled:opacity-40 dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>
          </div>

          {/* Activity Log */}
          <div className="space-y-2.5 border-t border-[#E4E4E7] pt-4 dark:border-[#27272A]">
            <h3 className="text-[11px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
              Activity Log
            </h3>
            <div className="space-y-2">
              {[...task.activity].reverse().map((entry) => (
                <div key={entry.id} className="flex items-start justify-between gap-2 text-xs">
                  <div className="flex items-start gap-2">
                    {entry.syncState === 'pending' ? (
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                    )}
                    <p className="text-[#3F3F46] dark:text-[#D4D4D8]">
                      <span className="font-semibold text-[#09090B] dark:text-[#F4F4F5]">
                        {entry.actor}
                      </span>{' '}
                      {entry.message}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase ${
                      entry.syncState === 'pending'
                        ? 'bg-[#22D3EE]/15 text-[#0891B2] dark:text-[#22D3EE]'
                        : 'bg-[#10B981]/12 text-[#059669] dark:text-[#10B981]'
                    }`}
                  >
                    {entry.syncState}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
