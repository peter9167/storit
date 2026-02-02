'use client';

import { clsx } from 'clsx';

interface ProgressBarProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'green' | 'yellow' | 'red';
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  size = 'md',
  color = 'blue',
  showLabel = false,
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={clsx('w-full', className)}>
      <div
        className={clsx('w-full bg-gray-200 rounded-full overflow-hidden', {
          'h-1': size === 'sm',
          'h-2': size === 'md',
          'h-4': size === 'lg',
        })}
      >
        <div
          className={clsx('h-full rounded-full transition-all duration-300', {
            'bg-blue-600': color === 'blue',
            'bg-green-600': color === 'green',
            'bg-yellow-500': color === 'yellow',
            'bg-red-600': color === 'red',
          })}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 text-sm text-gray-600 text-right">
          {Math.round(percentage)}%
        </div>
      )}
    </div>
  );
}
