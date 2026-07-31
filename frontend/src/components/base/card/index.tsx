import { type ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className }: CardProps): JSX.Element {
  return (
    <div className={cn('rounded-2xl border border-secondary-200 bg-white p-6 shadow-card transition-shadow duration-200 hover:shadow-card-hover', className)}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className }: CardProps): JSX.Element {
  return <div className={cn('mb-4', className)}>{children}</div>
}

export function CardTitle({ children, className }: CardProps): JSX.Element {
  return <h3 className={cn('text-lg font-semibold text-secondary-900', className)}>{children}</h3>
}

export function CardContent({ children, className }: CardProps): JSX.Element {
  return <div className={cn(className)}>{children}</div>
}

export default Card
