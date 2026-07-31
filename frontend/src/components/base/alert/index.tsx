import { type ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface AlertProps {
  variant?: 'info' | 'success' | 'warning' | 'error'
  title?: string
  children: ReactNode
  className?: string
}

export function Alert({ variant = 'info', title, children, className }: AlertProps): JSX.Element {
  return (
    <div
      role="alert"
      className={cn(
        'rounded-xl border p-4',
        {
          'border-info-200 bg-info-50 text-info-700': variant === 'info',
          'border-success-100 bg-success-50 text-success-700': variant === 'success',
          'border-warning-100 bg-warning-50 text-warning-700': variant === 'warning',
          'border-danger-100 bg-danger-50 text-danger-700': variant === 'error',
        },
        className
      )}
    >
      {title && <h4 className="mb-1 font-medium">{title}</h4>}
      <div className="text-sm">{children}</div>
    </div>
  )
}

export default Alert
