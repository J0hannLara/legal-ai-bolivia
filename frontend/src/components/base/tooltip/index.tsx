import { type ReactNode, useState } from 'react'
import { cn } from '@/utils/cn'

interface TooltipProps {
  content: string
  children: ReactNode
  className?: string
}

export function Tooltip({ content, children, className }: TooltipProps): JSX.Element {
  const [show, setShow] = useState(false)

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      {show && (
        <div
          role="tooltip"
          className={cn(
            'absolute bottom-full left-1/2 mb-2 -translate-x-1/2',
            'rounded-lg bg-secondary-900 px-3 py-1.5 text-xs text-white whitespace-nowrap',
            'z-50 shadow-elevated',
            className
          )}
        >
          {content}
        </div>
      )}
    </div>
  )
}

export default Tooltip
