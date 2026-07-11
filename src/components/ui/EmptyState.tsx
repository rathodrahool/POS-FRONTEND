import { cn } from '@/utils/cn'

interface EmptyStateProps {
  title: string
  description?: string
  icon?: string
  action?: React.ReactNode
  className?: string
}

/**
 * EmptyState — placeholder to show when lists (orders, menu, etc) are empty.
 * Matches the utilitarian, stark industrial style of the theme.
 */
export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-[var(--spacing-xl)] text-center',
        'border-[var(--border-width)] border-dashed border-[#0d0d0d]',
        'bg-white',
        className,
      )}
    >
      {icon && (
        <span className="text-4xl mb-[var(--spacing-md)]" role="img" aria-hidden="true">
          {icon}
        </span>
      )}
      <h3 className="text-[var(--font-size-lg)] font-bold uppercase tracking-wider text-[#0d0d0d]">
        {title}
      </h3>
      {description && (
        <p className="mt-[var(--spacing-sm)] text-[var(--font-size-sm)] text-[#0d0d0d]/60 max-w-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-[var(--spacing-md)]">{action}</div>}
    </div>
  )
}
