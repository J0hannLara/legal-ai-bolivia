import { cn } from '@/utils/cn'

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps): JSX.Element {
  return (
    <div
      className={cn('animate-skeleton rounded-xl bg-secondary-200', className)}
      aria-hidden="true"
    />
  )
}

export default Skeleton
