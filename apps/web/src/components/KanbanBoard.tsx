'use client';
import { useState } from 'react';
import { cn, getStatusLabel } from '@/lib/utils';
import { TaskCard } from './TaskCard';
import { Badge } from './ui/Badge';
import { Plus } from 'lucide-react';

interface KanbanTask {
  id: string;
  title: string;
  status: string;
  priority?: string;
  assignee?: { name: string } | null;
  dueDate?: string | null;
  project?: { id: string; name: string } | null;
}

interface KanbanBoardProps {
  tasks: KanbanTask[];
  columns: string[];
  className?: string;
  onStatusChange?: (taskId: string, newStatus: string) => void;
}

const columnColors: Record<string, string> = {
  backlog: 'bg-gray-50 border-gray-200',
  todo: 'bg-blue-50 border-blue-200',
  in_progress: 'bg-yellow-50 border-yellow-200',
  in_review: 'bg-purple-50 border-purple-200',
  done: 'bg-green-50 border-green-200',
  cancelled: 'bg-red-50 border-red-200',
};

export function KanbanBoard({ tasks, columns, className, onStatusChange }: KanbanBoardProps) {
  const [draggedTask, setDraggedTask] = useState<string | null>(null);

  const handleDragStart = (taskId: string) => {
    setDraggedTask(taskId);
  };

  const handleDrop = (status: string) => {
    if (draggedTask && onStatusChange) {
      onStatusChange(draggedTask, status);
    }
    setDraggedTask(null);
  };

  const getColumnTasks = (status: string) =>
    tasks.filter((t) => t.status === status);

  return (
    <div className={cn('flex gap-4 overflow-x-auto pb-4', className)}>
      {columns.map((status) => {
        const columnTasks = getColumnTasks(status);
        return (
          <div
            key={status}
            className={cn(
              'flex-shrink-0 w-72 rounded-xl border-2 p-3',
              columnColors[status] || 'bg-gray-50 border-gray-200'
            )}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(status)}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-gray-700">{getStatusLabel(status)}</h3>
                <Badge color="gray" size="sm">{columnTasks.length}</Badge>
              </div>
              <button className="rounded p-1 text-gray-400 hover:bg-white/50 hover:text-gray-600 transition-colors">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 min-h-[100px]">
              {columnTasks.map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => handleDragStart(task.id)}
                  className={cn(
                    'cursor-grab active:cursor-grabbing',
                    draggedTask === task.id && 'opacity-50'
                  )}
                >
                  <TaskCard task={task} compact />
                </div>
              ))}
              {columnTasks.length === 0 && (
                <div className="flex items-center justify-center h-20 rounded-lg border-2 border-dashed border-gray-200 text-xs text-gray-400">
                  Drop tasks here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
