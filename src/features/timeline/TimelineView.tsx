import { STATUS_META, getAssignee, type Task } from '../../types/task';
import { PriorityBadge } from '../../components/ui/Badge';

interface TimelineViewProps {
  tasks: Task[];
  onOpenTask: (taskId: string) => void;
}

const TOTAL_DAYS = 28;
const WEEKS = [
  { label: 'Week 1 · Dec 15–21', sprint: 'Sprint 14' },
  { label: 'Week 2 · Dec 22–28', sprint: 'Sprint 14' },
  { label: 'Week 3 · Dec 29–Jan 4', sprint: 'Sprint 15' },
  { label: 'Week 4 · Jan 5–11', sprint: 'Sprint 15' },
];
const TODAY_DAY_INDEX = 4.2;

export function TimelineView({ tasks, onOpenTask }: TimelineViewProps) {
  const sorted = [...tasks].sort((a, b) => a.startDay - b.startDay || a.id.localeCompare(b.id));

  return (
    <div className="h-full overflow-auto p-4 sm:p-5">
      <div className="min-w-[880px] overflow-hidden rounded-xl border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111116]">
        {/* Timeline Header */}
        <div className="grid grid-cols-[260px_1fr] border-b border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#18181B]/70">
          <div className="border-r border-[#E4E4E7] px-3 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase dark:border-[#27272A] dark:text-[#A1A1AA]">
            Task Roadmap ({sorted.length})
          </div>
          <div className="grid grid-cols-4 divide-x divide-[#E4E4E7] dark:divide-[#27272A]">
            {WEEKS.map((week) => (
              <div key={week.label} className="px-3 py-2">
                <div className="text-[11px] font-semibold text-[#09090B] dark:text-[#F4F4F5]">
                  {week.label}
                </div>
                <div className="font-mono text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                  {week.sprint}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Task Rows */}
        <div className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
          {sorted.map((task) => {
            const leftPct = Math.min(92, (task.startDay / TOTAL_DAYS) * 100);
            const widthPct = Math.max(6, Math.min(100 - leftPct, (task.durationDays / TOTAL_DAYS) * 100));
            const statusColor = STATUS_META[task.status].color;
            const assignee = getAssignee(task.assigneeId);

            return (
              <div
                key={task.id}
                onClick={() => onOpenTask(task.id)}
                className="group grid cursor-pointer grid-cols-[260px_1fr] transition-colors hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/50"
              >
                <div className="flex items-center justify-between gap-2 border-r border-[#E4E4E7] px-3 py-2.5 dark:border-[#27272A]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                        {task.id}
                      </span>
                      <PriorityBadge priority={task.priority} compact />
                    </div>
                    <p className="truncate text-xs font-medium text-[#09090B] group-hover:text-[#6366F1] dark:text-[#F4F4F5] dark:group-hover:text-white">
                      {task.title}
                    </p>
                  </div>
                  <span
                    className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                    style={{ backgroundColor: assignee.color }}
                    title={assignee.name}
                  >
                    {assignee.initials}
                  </span>
                </div>

                <div className="relative flex items-center py-2.5">
                  {/* Week vertical guide lines */}
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-4 divide-x divide-[#E4E4E7]/60 dark:divide-[#27272A]/60">
                    <div />
                    <div />
                    <div />
                    <div />
                  </div>

                  {/* Today indicator */}
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 z-10 w-px bg-[#22D3EE]"
                    style={{ left: `${(TODAY_DAY_INDEX / TOTAL_DAYS) * 100}%` }}
                  />

                  {/* Status Bar */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenTask(task.id);
                    }}
                    style={{
                      left: `${leftPct}%`,
                      width: `${widthPct}%`,
                      backgroundColor: `${statusColor}22`,
                      borderColor: `${statusColor}99`,
                    }}
                    className="relative z-20 flex h-7 items-center gap-1.5 overflow-hidden rounded-md border px-2 text-left transition hover:brightness-110"
                    title={`${task.id}: ${task.title} (${STATUS_META[task.status].label})`}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: statusColor }}
                    />
                    <span className="truncate font-mono text-[10px] font-semibold text-[#09090B] dark:text-[#F4F4F5]">
                      {task.id} · {task.durationDays}d
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
          {sorted.length === 0 && (
            <div className="px-4 py-12 text-center text-xs text-[#71717A] dark:text-[#A1A1AA]">
              No tasks scheduled for the active filters.
            </div>
          )}
        </div>
      </div>

      {/* Status Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-0.5 bg-[#22D3EE]" />
          Today (Dec 19)
        </span>
        {Object.entries(STATUS_META).map(([key, meta]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
            {meta.label}
          </span>
        ))}
      </div>
    </div>
  );
}
