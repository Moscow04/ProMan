'use client';
import { cn } from '@/lib/utils';

interface ProjectHealthBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function ProjectHealthBadge({ score, size = 'md', showLabel = true, className }: ProjectHealthBadgeProps) {
  const color = score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red';

  const sizeClasses = {
    sm: 'h-2 w-16',
    md: 'h-2.5 w-20',
    lg: 'h-3 w-24',
  };

  const labelSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn('rounded-full bg-gray-200 overflow-hidden', sizeClasses[size])}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500',
            color === 'green' && 'bg-green-500',
            color === 'yellow' && 'bg-yellow-500',
            color === 'red' && 'bg-red-500'
          )}
          style={{ width: `${score}%` }}
        />
      </div>
      {showLabel && (
        <span className={cn('font-medium', labelSizes[size], color === 'green' && 'text-green-700', color === 'yellow' && 'text-yellow-700', color === 'red' && 'text-red-700')}>
          {score}%
        </span>
      )}
    </div>
  );
}
