'use client';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      color: {
        green: 'bg-green-50 text-green-700 border border-green-200',
        yellow: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
        red: 'bg-red-50 text-red-700 border border-red-200',
        blue: 'bg-blue-50 text-blue-700 border border-blue-200',
        gray: 'bg-gray-100 text-gray-700 border border-gray-200',
        purple: 'bg-purple-50 text-purple-700 border border-purple-200',
        orange: 'bg-orange-50 text-orange-700 border border-orange-200',
      },
      size: {
        sm: 'px-2 py-0.5 text-[10px]',
        md: 'px-2.5 py-0.5 text-xs',
        lg: 'px-3 py-1 text-sm',
      },
    },
    defaultVariants: {
      color: 'gray',
      size: 'md',
    },
  }
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, color, size, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ color, size }), className)} {...props}>
      {dot && (
        <span
          className={cn(
            'mr-1.5 h-1.5 w-1.5 rounded-full',
            color === 'green' && 'bg-green-500',
            color === 'yellow' && 'bg-yellow-500',
            color === 'red' && 'bg-red-500',
            color === 'blue' && 'bg-blue-500',
            color === 'gray' && 'bg-gray-400',
            color === 'purple' && 'bg-purple-500',
            color === 'orange' && 'bg-orange-500',
          )}
        />
      )}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
export type { BadgeProps };
