import { useMemo } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { BoardView } from '../features/board/BoardView';
import { ListView } from '../features/list/ListView';
import { TimelineView } from '../features/timeline/TimelineView';
import { TaskDrawer } from '../features/task-drawer/TaskDrawer';
import { CommandMenu } from '../features/command-menu/CommandMenu';
import { CreateTaskModal } from '../features/board/CreateTaskModal';
import { SyncQueueDrawer } from '../features/board/SyncQueueDrawer';
import { ToastContainer } from '../components/ui/ToastContainer';
import { useAppStore } from '../store/useAppStore';
import { filterTasks, useUrlFilters } from '../hooks/useUrlFilters';
import { useSyncEngine, useSyncQueueQuery, useTasksQuery } from '../hooks/useSyncEngine';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import type { TaskStatus } from '../types/task';

export function AppShell() {
  const activeSprint = useAppStore((s) => s.activeSprint);
  const { data: tasks = [], isLoading } = useTasksQuery();
  const { data: syncQueue = [] } = useSyncQueueQuery();
  const {
    filters,
    setFilter,
    clearFilters,
    activeFilterCount,
    openTaskDrawer,
    closeTaskDrawer,
  } = useUrlFilters();

  const {
    createTask,
    updateTask,
    moveTask,
    deleteTask,
    bulkUpdateTasks,
    bulkDeleteTasks,
    undo,
    redo,
    flushSyncQueue,
    resetSeed,
  } = useSyncEngine();

  useKeyboardShortcuts({
    onUndo: () => void undo(),
    onRedo: () => void redo(),
  });

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters, activeSprint),
    [tasks, filters, activeSprint],
  );

  const selectedTask = useMemo(
    () => (filters.task ? tasks.find((t) => t.id === filters.task) ?? null : null),
    [filters.task, tasks],
  );

  const handleQuickAdd = async (status: TaskStatus, title: string) => {
    await createTask({
      title,
      description: '',
      status,
      priority: 'medium',
      assigneeId: 'manjeet',
      labels: ['Frontend'],
      storyPoints: 2,
      sprint: activeSprint === 'All Sprints' ? 'Sprint 14' : activeSprint,
      dueDate: '2026-12-28',
    });
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-[#F4F4F5]">
      <Sidebar tasks={tasks} />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          filters={filters}
          activeFilterCount={activeFilterCount}
          pendingSyncCount={syncQueue.length}
          onSetFilter={setFilter}
          onClearFilters={clearFilters}
          onUndo={() => void undo()}
          onRedo={() => void redo()}
        />

        <main className="min-h-0 flex-1 overflow-hidden">
          {isLoading ? (
            <div className="flex h-full items-center justify-center p-6">
              <div className="flex items-center gap-2 font-mono text-xs text-[#71717A] dark:text-[#A1A1AA]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#22D3EE]" />
                Hydrating IndexedDB workspace…
              </div>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={<Navigate to="/board" replace />} />
              <Route
                path="/board"
                element={
                  <BoardView
                    tasks={filteredTasks}
                    onOpenTask={openTaskDrawer}
                    onMoveTask={moveTask}
                    onQuickAdd={handleQuickAdd}
                  />
                }
              />
              <Route
                path="/list"
                element={
                  <ListView
                    tasks={filteredTasks}
                    onOpenTask={openTaskDrawer}
                    onBulkUpdate={bulkUpdateTasks}
                    onBulkDelete={bulkDeleteTasks}
                  />
                }
              />
              <Route
                path="/timeline"
                element={
                  <TimelineView tasks={filteredTasks} onOpenTask={openTaskDrawer} />
                }
              />
              <Route path="*" element={<Navigate to="/board" replace />} />
            </Routes>
          )}
        </main>
      </div>

      <TaskDrawer
        task={selectedTask}
        onClose={closeTaskDrawer}
        onUpdate={updateTask}
        onDelete={deleteTask}
      />

      <CreateTaskModal
        onCreate={async (input) => {
          await createTask(input);
        }}
      />

      <SyncQueueDrawer
        queue={syncQueue}
        onFlush={flushSyncQueue}
        onResetSeed={resetSeed}
      />

      <CommandMenu
        tasks={tasks}
        onOpenTask={openTaskDrawer}
        onUndo={() => void undo()}
        onRedo={() => void redo()}
      />

      <ToastContainer />
    </div>
  );
}
