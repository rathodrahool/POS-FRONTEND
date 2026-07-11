import { memo } from 'react'
import { cn } from '@/utils/cn'
import { QuantityStepper } from '@/components/ui/QuantityStepper'
import { Button } from '@/components/ui/Button'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { CartItem } from '../types/pos.types'

interface OrderItemProps {
  item: CartItem
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
  className?: string
}

/**
 * OrderItem — single line row inside the active cart listing.
 * Displays item name, a +/- quantity stepper, and the final absolute price sum.
 * Row is in alternating gray/white theme.
 * memoized.
 */
export const OrderItem = memo(function OrderItem({
  item,
  onQuantityChange,
  onRemove,
  className,
}: OrderItemProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between p-[var(--spacing-md)] border-b-[1px] border-black bg-white gap-[var(--spacing-xs)]',
        className,
      )}
    >
      {/* Detail */}
      <div className="flex-1 min-w-0 pr-[var(--spacing-sm)]">
        <h4 className="text-[var(--font-size-sm)] font-bold text-[#0d0d0d] uppercase truncate">
          {item.product.name}
        </h4>
        <span className="text-[11px] text-[#0d0d0d]/40 font-mono">
          {item.product.price} × {item.quantity}
        </span>
      </div>

      {/* Stepper + Price Actions */}
      <div className="flex items-center gap-[var(--spacing-md)]">
        <QuantityStepper
          value={item.quantity}
          onChange={onQuantityChange}
          min={0}
        />
        
        <div className="w-[80px] text-right font-mono">
          <PriceDisplay amount={item.product.price * item.quantity} size="sm" />
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="h-9 w-9 p-0 border-[#0d0d0d] hover:bg-[#ff3b00] hover:text-white"
          aria-label={`Remove ${item.product.name} from order`}
        >
          🗑
        </Button>
      </div>
    </div>
  )
})
