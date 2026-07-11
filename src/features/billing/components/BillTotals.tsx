import { cn } from '@/utils/cn'
import { PriceDisplay } from '@/components/ui/PriceDisplay'

interface BillTotalsProps {
  subtotal: number
  tax: number
  total: number
  className?: string
}

/**
 * BillTotals — invoice totals display block.
 * Utilizes standard, clean industrial borders with dashes and bold prices.
 */
export function BillTotals({ subtotal, tax, total, className }: BillTotalsProps) {
  return (
    <div
      className={cn(
        'border-[var(--border-width)] border-[#0d0d0d] bg-white p-[var(--spacing-md)] flex flex-col gap-3',
        className,
      )}
    >
      <div className="flex justify-between items-center text-xs font-bold text-[#0d0d0d]/50">
        <span>SUBTOTAL</span>
        <PriceDisplay amount={subtotal} size="sm" />
      </div>

      <div className="flex justify-between items-center text-xs font-bold text-[#0d0d0d]/50">
        <span>SGST + CGST (5%)</span>
        <PriceDisplay amount={tax} size="sm" />
      </div>

      <div className="border-t-[1.5px] border-dashed border-[#0d0d0d] pt-3 mt-1 flex justify-between items-center">
        <span className="text-[var(--font-size-base)] font-bold text-[#0d0d0d] uppercase">
          GRAND TOTAL
        </span>
        <PriceDisplay amount={total} size="lg" />
      </div>
    </div>
  )
}
