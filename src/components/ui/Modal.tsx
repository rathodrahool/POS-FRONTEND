import { useEffect, useRef } from 'react'
import { cn } from '@/utils/cn'
import { Button } from './Button'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  /** Footer action buttons */
  footer?: React.ReactNode
  className?: string
}

/**
 * Modal — full-screen overlay with centered content panel.
 * Industrial style: sharp corners, 2px borders, no shadow (flat).
 * Closes on backdrop click or Escape key.
 */
export function Modal({ isOpen, onClose, title, children, footer, className }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center"
      style={{ zIndex: 'var(--z-modal)' }}
      aria-modal="true"
      role="dialog"
      aria-labelledby="modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0d0d0d]/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className={cn(
          'relative w-full max-w-lg bg-white border-[var(--border-width)] border-[#0d0d0d]',
          'flex flex-col max-h-[90vh]',
          className,
        )}
      >
        {/* Header */}
        <header className="flex items-center justify-between border-b-[var(--border-width)] border-[#0d0d0d] px-[var(--spacing-md)] h-14">
          <h2
            id="modal-title"
            className="text-[var(--font-size-base)] font-bold uppercase tracking-wider text-[#0d0d0d]"
          >
            {title}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close modal">
            ✕
          </Button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-[var(--spacing-md)]">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <footer className="border-t-[var(--border-width)] border-[#0d0d0d] p-[var(--spacing-md)]">
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}
