import { type ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info'
  children: ReactNode
  className?: string
}

export function Badge({ variant = 'default', children, className }: BadgeProps): JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        {
          'bg-secondary-100 text-secondary-700': variant === 'default',
          'bg-success-50 text-success-700': variant === 'success',
          'bg-warning-50 text-warning-700': variant === 'warning',
          'bg-danger-50 text-danger-700': variant === 'error',
          'bg-info-50 text-info-700': variant === 'info',
        },
        className
      )}
    >
      {children}
    </span>
  )
}

export default Badge
