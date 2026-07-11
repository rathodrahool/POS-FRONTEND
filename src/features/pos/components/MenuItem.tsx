import { memo } from 'react'
import { cn } from '@/utils/cn'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { Product } from '../types/pos.types'

interface MenuItemProps {
  product: Product
  onAdd: (product: Product) => void
  disabled?: boolean
  className?: string
}

/**
 * MenuItem Card — displays item image (optional token style placeholder),
 * title, prep time badge, price label, and is clickable.
 * memo matches SKILL.md specs for heavy list grid rendering.
 */
export const MenuItem = memo(function MenuItem({
  product,
  onAdd,
  disabled = false,
  className,
}: MenuItemProps) {
  const handleClick = () => {
    if (product.isAvailable && !disabled) {
      onAdd(product)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={!product.isAvailable || disabled}
      className={cn(
        'group flex flex-col text-left bg-white',
        'border-[var(--border-width)] border-[#0d0d0d]',
        'transition-colors duration-[var(--transition-fast)] cursor-pointer select-none',
        product.isAvailable
          ? 'hover:bg-[#fcfcfc] active:bg-[#f5f5f5]'
          : 'opacity-40 cursor-not-allowed',
        className,
      )}
      aria-label={`Add ${product.name} to order for ${product.price} rupees`}
    >
      {/* Product Content Details */}
      <div className="flex-1 p-[var(--spacing-md)] flex flex-col justify-between">
        <div>
          {/* Availability / Category tag alternative indicator */}
          <div className="flex justify-between items-center mb-[var(--spacing-sm)]">
            <span className="text-[10px] font-mono tracking-wider text-[#0d0d0d]/40 uppercase">
              ⏱ {product.preparationTimeMinutes} MINS
            </span>
            {!product.isAvailable && (
              <span className="text-[10px] font-bold text-[#ff3b00]">OUT OF STOCK</span>
            )}
          </div>

          <h3 className="text-[var(--font-size-base)] font-bold text-[#0d0d0d] uppercase line-clamp-2">
            {product.name}
          </h3>
        </div>

        {/* Pricing footer inside Card */}
        <div className="mt-[var(--spacing-md)] pt-[var(--spacing-sm)] border-t-[1px] border-dashed border-[#0d0d0d]">
          <PriceDisplay amount={product.price} size="md" />
        </div>
      </div>
    </button>
  )
})
