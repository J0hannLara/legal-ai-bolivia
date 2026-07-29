import { type ReactNode, useEffect, useRef } from 'react'
import { cn } from '@/utils/cn'

interface DialogProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  className?: string
}

export function Dialog({ open, onClose, title, children, className }: DialogProps): JSX.Element | null {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      dialog.showModal()
    } else {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className={cn(
        'rounded-[20px] border border-secondary-200 bg-white p-0 shadow-elevated backdrop:bg-black/40 backdrop:backdrop-blur-sm',
        'w-full max-w-md',
        className
      )}
    >
      <div className="p-6">
        {title && (
          <h2 className="mb-4 text-lg font-semibold text-secondary-900">{title}</h2>
        )}
        {children}
      </div>
    </dialog>
  )
}

export default Dialog
