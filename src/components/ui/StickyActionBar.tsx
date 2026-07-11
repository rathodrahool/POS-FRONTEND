import { cn } from '@/utils/cn'

interface StickyActionBarProps {
  children: React.ReactNode
  className?: string
}

/**
 * StickyActionBar — spans full width at the bottom of the viewport/container.
 * Matches the industrial POS style (thick top border, flat, sticky positioning).
 * Used for high-action contexts like checkout buttons, sending orders to kitchen.
 */
export function StickyActionBar({ children, className }: StickyActionBarProps) {
  return (
    <div
      className={cn(
        'sticky bottom-0 left-0 right-0 z-[var(--z-sticky)]',
        'border-t-[var(--border-width)] border-[#0d0d0d] bg-white',
        'p-[var(--spacing-md)] flex items-center justify-between gap-[var(--spacing-md)]',
        className,
      )}
      role="region"
      aria-label="Actions"
    >
      {children}
    </div>
  )
}
