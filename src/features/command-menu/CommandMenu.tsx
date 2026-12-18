import { Command } from 'cmdk';
import {
  CalendarRange,
  KanbanSquare,
  List,
  Moon,
  Plus,
  Redo2,
  Search,
  Sun,
  Undo2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import type { Task } from '../../types/task';
import { PriorityBadge } from '../../components/ui/Badge';

interface CommandMenuProps {
  tasks: Task[];
  onOpenTask: (taskId: string) => void;
  onUndo: () => void;
  onRedo: () => void;
}

export function CommandMenu({ tasks, onOpenTask, onUndo, onRedo }: CommandMenuProps) {
  const open = useAppStore((s) => s.commandOpen);
  const setOpen = useAppStore((s) => s.setCommandOpen);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const isOnline = useAppStore((s) => s.isOnline);
  const toggleOnline = useAppStore((s) => s.toggleOnline);
  const openCreateModal = useAppStore((s) => s.openCreateModal);
  const navigate = useNavigate();

  if (!open) return null;

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-2xl dark:border-[#27272A] dark:bg-[#111116]"
      >
        <Command label="Global Command Menu">
          <div className="flex items-center gap-2 border-b border-[#E4E4E7] px-3.5 py-2.5 dark:border-[#27272A]">
            <Search className="h-4 w-4 shrink-0 text-[#71717A] dark:text-[#A1A1AA]" />
            <Command.Input
              autoFocus
              placeholder="Jump to task, switch view, or run action..."
              className="w-full bg-transparent text-sm text-[#09090B] placeholder:text-[#71717A] focus:outline-none dark:text-[#F4F4F5] dark:placeholder:text-[#A1A1AA]"
            />
            <kbd className="rounded border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[10px] text-[#71717A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-[340px] overflow-y-auto p-1.5">
            <Command.Empty className="py-8 text-center text-xs text-[#71717A] dark:text-[#A1A1AA]">
              No matching commands or tasks.
            </Command.Empty>

            <Command.Group heading="Actions">
              <Command.Item
                onSelect={() => run(() => openCreateModal('todo'))}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
              >
                <Plus className="h-3.5 w-3.5 text-[#6366F1]" />
                <span className="flex-1">Create new task</span>
                <kbd className="font-mono text-[10px] text-[#71717A]">C</kbd>
              </Command.Item>
              <Command.Item
                onSelect={() => run(toggleOnline)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
              >
                {isOnline ? (
                  <WifiOff className="h-3.5 w-3.5 text-[#F59E0B]" />
                ) : (
                  <Wifi className="h-3.5 w-3.5 text-[#22D3EE]" />
                )}
                <span className="flex-1">
                  Switch to {isOnline ? 'Offline Mode (Queue mutations)' : 'Online Mode (Auto-sync)'}
                </span>
              </Command.Item>
              <Command.Item
                onSelect={() => run(toggleTheme)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5 text-[#F59E0B]" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-[#6366F1]" />
                )}
                <span className="flex-1">Toggle {theme === 'dark' ? 'Light' : 'Dark'} mode</span>
              </Command.Item>
              <Command.Item
                onSelect={() => run(onUndo)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
              >
                <Undo2 className="h-3.5 w-3.5 text-[#71717A]" />
                <span className="flex-1">Undo last change</span>
                <kbd className="font-mono text-[10px] text-[#71717A]">⌘Z</kbd>
              </Command.Item>
              <Command.Item
                onSelect={() => run(onRedo)}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
              >
                <Redo2 className="h-3.5 w-3.5 text-[#71717A]" />
                <span className="flex-1">Redo change</span>
                <kbd className="font-mono text-[10px] text-[#71717A]">⇧⌘Z</kbd>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Views">
              <Command.Item
                onSelect={() => run(() => navigate('/board'))}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
              >
                <KanbanSquare className="h-3.5 w-3.5 text-[#6366F1]" />
                <span>Go to Kanban Board</span>
              </Command.Item>
              <Command.Item
                onSelect={() => run(() => navigate('/list'))}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
              >
                <List className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>Go to List Table View</span>
              </Command.Item>
              <Command.Item
                onSelect={() => run(() => navigate('/timeline'))}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
              >
                <CalendarRange className="h-3.5 w-3.5 text-[#10B981]" />
                <span>Go to Sprint Timeline View</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Tasks">
              {tasks.map((task) => (
                <Command.Item
                  key={task.id}
                  value={`${task.id} ${task.title} ${task.labels.join(' ')}`}
                  onSelect={() => run(() => onOpenTask(task.id))}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs text-[#09090B] dark:text-[#F4F4F5]"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 font-mono text-[10px] text-[#71717A] dark:text-[#A1A1AA]">
                      {task.id}
                    </span>
                    <span className="truncate">{task.title}</span>
                  </div>
                  <PriorityBadge priority={task.priority} compact />
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
