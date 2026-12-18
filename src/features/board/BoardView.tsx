import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { COLUMNS, type Task, type TaskStatus } from '../../types/task';
import { BoardColumn } from './BoardColumn';
import { TaskCard } from './TaskCard';

interface BoardViewProps {
  tasks: Task[];
  onOpenTask: (taskId: string) => void;
  onMoveTask: (taskId: string, status: TaskStatus, targetIndex: number) => Promise<void>;
  onQuickAdd: (status: TaskStatus, title: string) => Promise<void>;
}

export function BoardView({ tasks, onOpenTask, onMoveTask, onQuickAdd }: BoardViewProps) {
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const grouped = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      backlog: [],
      todo: [],
      in_progress: [],
      in_review: [],
      done: [],
    };
    for (const task of tasks) {
      map[task.status].push(task);
    }
    for (const col of COLUMNS) {
      map[col.id].sort((a, b) => a.order - b.order);
    }
    return map;
  }, [tasks]);

  const activeTask = activeTaskId ? tasks.find((t) => t.id === activeTaskId) ?? null : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveTaskId(String(event.active.id));
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveTaskId(null);
    const { active, over } = event;
    if (!over) return;

    const draggedId = String(active.id);
    const overId = String(over.id);
    if (draggedId === overId) return;

    const draggedTask = tasks.find((t) => t.id === draggedId);
    if (!draggedTask) return;

    let targetStatus: TaskStatus = draggedTask.status;
    let targetIndex = 0;

    if (overId.startsWith('col-')) {
      targetStatus = overId.replace('col-', '') as TaskStatus;
      targetIndex = grouped[targetStatus].length;
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      if (!overTask) return;
      targetStatus = overTask.status;
      targetIndex = grouped[targetStatus].findIndex((t) => t.id === overId);
      if (targetIndex < 0) targetIndex = grouped[targetStatus].length;
    }

    await onMoveTask(draggedId, targetStatus, targetIndex);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={(e) => void handleDragEnd(e)}
      onDragCancel={() => setActiveTaskId(null)}
    >
      <div className="flex h-full gap-3.5 overflow-x-auto p-4 sm:p-5">
        {COLUMNS.map((col) => (
          <BoardColumn
            key={col.id}
            id={col.id}
            title={col.title}
            wipLimit={col.wipLimit}
            dotColor={col.dotColor}
            tasks={grouped[col.id]}
            onOpenTask={onOpenTask}
            onQuickAdd={onQuickAdd}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} onOpen={() => {}} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
