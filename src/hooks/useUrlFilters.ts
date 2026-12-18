import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Task, TaskLabel, TaskPriority, TaskStatus } from '../types/task';

export interface UrlFilterState {
  q: string;
  priority: TaskPriority | '';
  status: TaskStatus | '';
  assignee: string;
  label: TaskLabel | '';
  task: string | null;
}

export function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters: UrlFilterState = useMemo(
    () => ({
      q: searchParams.get('q') ?? '',
      priority: (searchParams.get('priority') as TaskPriority) || '',
      status: (searchParams.get('status') as TaskStatus) || '',
      assignee: searchParams.get('assignee') ?? '',
      label: (searchParams.get('label') as TaskLabel) || '',
      task: searchParams.get('task'),
    }),
    [searchParams],
  );

  const setFilter = useCallback(
    (key: keyof UrlFilterState, value: string | null) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (!value) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams();
        const openTask = prev.get('task');
        if (openTask) next.set('task', openTask);
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.q) count++;
    if (filters.priority) count++;
    if (filters.status) count++;
    if (filters.assignee) count++;
    if (filters.label) count++;
    return count;
  }, [filters]);

  return {
    filters,
    setFilter,
    clearFilters,
    activeFilterCount,
    openTaskDrawer: (taskId: string) => setFilter('task', taskId),
    closeTaskDrawer: () => setFilter('task', null),
  };
}

export function filterTasks(
  tasks: Task[],
  filters: UrlFilterState,
  activeSprint: string,
): Task[] {
  const query = filters.q.trim().toLowerCase();

  return tasks.filter((task) => {
    if (activeSprint !== 'All Sprints' && task.sprint !== activeSprint) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.status && task.status !== filters.status) return false;
    if (filters.assignee && task.assigneeId !== filters.assignee) return false;
    if (filters.label && !task.labels.includes(filters.label)) return false;
    if (query) {
      const hay = `${task.id} ${task.title} ${task.description} ${task.labels.join(' ')}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}
