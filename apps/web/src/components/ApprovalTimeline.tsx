'use client';
import { cn, formatDateTime } from '@/lib/utils';
import { CheckCircle, XCircle, Clock, User } from 'lucide-react';

interface ApprovalEvent {
  id: string;
  action: string;
  comment?: string;
  actor: { name: string };
  createdAt: string;
}

interface ApprovalTimelineProps {
  events: ApprovalEvent[];
  className?: string;
}

const actionConfig: Record<string, { icon: any; color: string; bgColor: string }> = {
  approved: { icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-100' },
  rejected: { icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-100' },
  submitted: { icon: Clock, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
  requested_changes: { icon: Clock, color: 'text-orange-600', bgColor: 'bg-orange-100' },
  cancelled: { icon: XCircle, color: 'text-gray-600', bgColor: 'bg-gray-100' },
};

export function ApprovalTimeline({ events, className }: ApprovalTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400 text-sm">
        No approval events yet
      </div>
    );
  }

  return (
    <div className={cn('space-y-0', className)}>
      {events.map((event, idx) => {
        const config = actionConfig[event.action] || actionConfig.submitted;
        const Icon = config.icon;
        const isLast = idx === events.length - 1;
        return (
          <div key={event.id} className="relative flex gap-4 pb-6">
            {!isLast && (
              <div className="absolute left-[17px] top-10 bottom-0 w-0.5 bg-gray-200" />
            )}
            <div className={cn('flex-shrink-0 h-9 w-9 rounded-full flex items-center justify-center', config.bgColor)}>
              <Icon className={cn('h-4 w-4', config.color)} />
            </div>
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-900">
                  {event.action.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {event.actor.name}
                </span>
                <span>{formatDateTime(event.createdAt)}</span>
              </div>
              {event.comment && (
                <p className="mt-1.5 text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 border border-gray-100">
                  {event.comment}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
