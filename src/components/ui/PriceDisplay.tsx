import { cn } from '@/utils/cn'
import { formatPrice } from '@/utils/formatPrice'

interface PriceDisplayProps {
  amount: number
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizeClasses = {
  sm: 'text-[var(--font-size-sm)] line-height-tight font-bold',
  md: 'text-[var(--font-size-base)] line-height-normal font-bold',
  lg: 'text-[var(--font-size-lg)] line-height-relaxed font-bold',
  xl: 'text-[var(--font-size-price)] line-height-price font-bold tracking-tight font-sans',
}

/**
 * PriceDisplay — standard and consistent format for all pricing.
 * Bold, uppercase tracking, clean display. Matches design system specs.
 */
export function PriceDisplay({ amount, size = 'md', className }: PriceDisplayProps) {
  return (
    <span
      className={cn(
        'font-mono tabular-nums text-[#0d0d0d]',
        sizeClasses[size],
        className,
      )}
    >
      {formatPrice(amount)}
    </span>
  )
}
