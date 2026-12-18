import { useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/react-table';
import { ArrowUpDown, Trash2, X } from 'lucide-react';
import {
  ASSIGNEES,
  COLUMNS,
  PRIORITY_META,
  TASK_PRIORITIES,
  getAssignee,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from '../../types/task';
import { LabelBadge, PriorityBadge, StatusPill } from '../../components/ui/Badge';

interface ListViewProps {
  tasks: Task[];
  onOpenTask: (taskId: string) => void;
  onBulkUpdate: (ids: string[], patch: Partial<Task>, summary: string) => Promise<void>;
  onBulkDelete: (ids: string[]) => Promise<void>;
}

export function ListView({ tasks, onOpenTask, onBulkUpdate, onBulkDelete }: ListViewProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: 'priority', desc: true }]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const columns = useMemo<ColumnDef<Task>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <input
            type="checkbox"
            aria-label="Select all tasks"
            checked={table.getIsAllRowsSelected()}
            onChange={table.getToggleAllRowsSelectedHandler()}
            className="h-3.5 w-3.5 rounded border-[#71717A] accent-[#6366F1]"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            aria-label={`Select ${row.original.id}`}
            checked={row.getIsSelected()}
            onClick={(e) => e.stopPropagation()}
            onChange={row.getToggleSelectedHandler()}
            className="h-3.5 w-3.5 rounded border-[#71717A] accent-[#6366F1]"
          />
        ),
        enableSorting: false,
      },
      {
        accessorKey: 'id',
        header: 'ID',
        cell: ({ row }) => (
          <span className="font-mono text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
            {row.original.id}
          </span>
        ),
      },
      {
        accessorKey: 'title',
        header: 'Title',
        cell: ({ row }) => (
          <div className="min-w-[220px]">
            <span className="text-[13px] font-medium text-[#09090B] dark:text-[#F4F4F5]">
              {row.original.title}
            </span>
            {row.original.labels.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                {row.original.labels.slice(0, 2).map((label) => (
                  <LabelBadge key={label} label={label} />
                ))}
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusPill status={row.original.status} />,
      },
      {
        accessorKey: 'priority',
        header: 'Priority',
        sortingFn: (a, b) =>
          PRIORITY_META[a.original.priority].rank - PRIORITY_META[b.original.priority].rank,
        cell: ({ row }) => <PriorityBadge priority={row.original.priority} />,
      },
      {
        accessorKey: 'assigneeId',
        header: 'Assignee',
        cell: ({ row }) => {
          const assignee = getAssignee(row.original.assigneeId);
          return (
            <span className="inline-flex items-center gap-2 text-xs text-[#3F3F46] dark:text-[#D4D4D8]">
              <span
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                style={{ backgroundColor: assignee.color }}
              >
                {assignee.initials}
              </span>
              <span className="hidden sm:inline">{assignee.name}</span>
            </span>
          );
        },
      },
      {
        accessorKey: 'storyPoints',
        header: 'Pts',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-[#71717A] tabular-nums dark:text-[#A1A1AA]">
            {row.original.storyPoints}
          </span>
        ),
      },
      {
        accessorKey: 'dueDate',
        header: 'Due Date',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-[#71717A] tabular-nums dark:text-[#A1A1AA]">
            {row.original.dueDate}
          </span>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: tasks,
    columns,
    state: { sorting, rowSelection },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectedIds = Object.keys(rowSelection).filter((k) => rowSelection[k]);

  return (
    <div className="relative h-full overflow-auto p-4 sm:p-5">
      <div className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white dark:border-[#27272A] dark:bg-[#111116]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#18181B]/70"
                >
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    return (
                      <th
                        key={header.id}
                        className="px-3 py-2.5 text-[11px] font-semibold tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]"
                      >
                        {canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1 hover:text-[#09090B] dark:hover:text-[#F4F4F5]"
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <ArrowUpDown className="h-3 w-3 opacity-60" />
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onOpenTask(row.original.id)}
                  className={`cursor-pointer transition-colors ${
                    row.getIsSelected()
                      ? 'bg-[#6366F1]/[0.08] dark:bg-[#6366F1]/[0.14]'
                      : 'hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60'
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-2.5 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-4 py-12 text-center text-xs text-[#71717A] dark:text-[#A1A1AA]"
                  >
                    No tasks match your active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Multi-Select Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div
          role="region"
          aria-label="Bulk task actions"
          className="sticky bottom-4 z-30 mx-auto mt-4 flex w-fit flex-wrap items-center gap-2 rounded-xl border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs text-[#F4F4F5] shadow-2xl dark:border-[#3F3F46] dark:bg-[#18181B]"
        >
          <span className="font-mono font-semibold text-[#22D3EE] tabular-nums">
            {selectedIds.length} selected
          </span>

          <select
            aria-label="Bulk update status"
            defaultValue=""
            onChange={(e) => {
              const status = e.target.value as TaskStatus;
              if (!status) return;
              void onBulkUpdate(selectedIds, { status }, `set status to ${status.replace('_', ' ')}`);
              e.target.value = '';
              setRowSelection({});
            }}
            className="rounded-md border border-[#3F3F46] bg-[#111116] px-2 py-1 text-xs text-[#F4F4F5]"
          >
            <option value="">Set status…</option>
            {COLUMNS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Bulk update priority"
            defaultValue=""
            onChange={(e) => {
              const priority = e.target.value as TaskPriority;
              if (!priority) return;
              void onBulkUpdate(selectedIds, { priority }, `set priority to ${priority}`);
              e.target.value = '';
              setRowSelection({});
            }}
            className="rounded-md border border-[#3F3F46] bg-[#111116] px-2 py-1 text-xs text-[#F4F4F5]"
          >
            <option value="">Set priority…</option>
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_META[p].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Bulk update assignee"
            defaultValue=""
            onChange={(e) => {
              const assigneeId = e.target.value;
              if (!assigneeId) return;
              const name = getAssignee(assigneeId).name;
              void onBulkUpdate(selectedIds, { assigneeId }, `assigned to ${name}`);
              e.target.value = '';
              setRowSelection({});
            }}
            className="rounded-md border border-[#3F3F46] bg-[#111116] px-2 py-1 text-xs text-[#F4F4F5]"
          >
            <option value="">Assign to…</option>
            {ASSIGNEES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              void onBulkDelete(selectedIds);
              setRowSelection({});
            }}
            className="inline-flex items-center gap-1 rounded-md bg-[#EF4444]/20 px-2.5 py-1 font-medium text-[#FCA5A5] transition hover:bg-[#EF4444]/35"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>

          <button
            type="button"
            onClick={() => setRowSelection({})}
            aria-label="Clear selection"
            className="rounded p-1 text-[#A1A1AA] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
