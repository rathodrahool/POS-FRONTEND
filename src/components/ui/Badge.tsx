import { cn } from '@/utils/cn'

type BadgeVariant = 'default' | 'occupied' | 'free' | 'reserved' | 'accent'

interface BadgeProps {
  label: string
  variant?: BadgeVariant
  className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
  default:  'bg-[#0d0d0d] text-white border-[#0d0d0d]',
  occupied: 'bg-[#0d0d0d] text-white border-[#0d0d0d]',
  free:     'bg-white text-[#0d0d0d] border-[#0d0d0d]',
  reserved: 'bg-[#f5f5f5] text-[#0d0d0d] border-[#0d0d0d]',
  accent:   'bg-[#ff3b00] text-white border-[#ff3b00]',
}

/**
 * Badge — status chip for tables, orders, categories.
 * Sharp corners, 2px border, bold uppercase text.
 */
export function Badge({ label, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5',
        'text-[var(--font-size-xs)] font-bold uppercase tracking-wider',
        'border-[var(--border-width)]',
        variantClasses[variant],
        className,
      )}
    >
      {label}
    </span>
  )
}
