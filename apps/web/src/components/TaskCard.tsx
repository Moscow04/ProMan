'use client';
import Link from 'next/link';
import { cn, formatDate, getStatusColor } from '@/lib/utils';
import { Badge } from './ui/Badge';
import { Calendar, User, AlertCircle } from 'lucide-react';

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    status: string;
    priority?: string;
    assignee?: { name: string; avatarUrl?: string } | null;
    dueDate?: string | null;
    project?: { id: string; name: string } | null;
  };
  compact?: boolean;
}

export function TaskCard({ task, compact }: TaskCardProps) {
  const statusColor = getStatusColor(task.status) as any;

  return (
    <Link href={`/tasks/${task.id}`}>
      <div
        className={cn(
          'group rounded-lg border border-gray-200 bg-white p-3 transition-all hover:border-gray-300 hover:shadow-sm',
          compact && 'p-2.5'
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5">
              <Badge color={statusColor} size="sm">
                {task.status.replace(/_/g, ' ')}
              </Badge>
              {task.priority && task.priority === 'high' && (
                <AlertCircle className="h-3.5 w-3.5 text-red-500" />
              )}
            </div>
            <h4
              className={cn(
                'font-medium text-gray-900 leading-snug group-hover:text-primary-600 transition-colors',
                compact ? 'text-sm' : 'text-sm'
              )}
            >
              {task.title}
            </h4>
          </div>
        </div>

        <div className={cn('flex items-center gap-3 text-xs text-gray-500', compact ? 'mt-2' : 'mt-3')}>
          {task.assignee && (
            <div className="flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              <span className="truncate max-w-[100px]">{task.assignee.name}</span>
            </div>
          )}
          {task.dueDate && (
            <div className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>{formatDate(task.dueDate)}</span>
            </div>
          )}
          {task.project && !compact && (
            <span className="truncate text-gray-400">{task.project.name}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
