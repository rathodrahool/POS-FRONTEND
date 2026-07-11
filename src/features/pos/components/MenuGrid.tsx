import { cn } from '@/utils/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { Product } from '../types/pos.types'
import { MenuItem } from './MenuItem'

interface MenuGridProps {
  products: Product[]
  onAdd: (product: Product) => void
  isLoading?: boolean
  className?: string
}

/**
 * MenuGrid — responsive grid containing product cards.
 * Handles loading placeholders and empty search/filter states.
 */
export function MenuGrid({ products, onAdd, isLoading = false, className }: MenuGridProps) {
  if (isLoading) {
    return (
      <div className={cn('grid grid-cols-2 md:grid-cols-3 gap-[var(--spacing-gutter)] p-[var(--spacing-gutter)]', className)}>
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-32 bg-white border-[var(--border-width)] border-[#0d0d0d] animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return (
      <div className="p-[var(--spacing-lg)]">
        <EmptyState
          title="NO PRODUCTS FOUND"
          description="Try selecting a different category or update the inventory catalog."
          icon="🍽️"
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'grid grid-cols-2 md:grid-cols-3 gap-[var(--spacing-gutter)] p-[var(--spacing-gutter)] bg-[#0d0d0d]',
        className,
      )}
    >
      {products.map((product) => (
        <MenuItem key={product.id} product={product} onAdd={onAdd} />
      ))}
    </div>
  )
}
