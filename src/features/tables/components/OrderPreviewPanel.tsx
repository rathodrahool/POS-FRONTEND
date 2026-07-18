import { useNavigate } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { Button } from '@/components/ui/Button'
import { OrderPreview } from '../types/table.types'

interface OrderPreviewPanelProps {
  preview: OrderPreview | null
  isLoading?: boolean
  onClose: () => void
  className?: string
}

/**
 * OrderPreviewPanel — sidebar component overlay on TablesPage.
 * Shows active order line items, pricing totals, and directs to active billing page.
 */
export function OrderPreviewPanel({
  preview,
  isLoading = false,
  onClose,
  className,
}: OrderPreviewPanelProps) {
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className={cn('flex flex-col h-full bg-white p-[var(--spacing-md)] animate-pulse', className)} />
    )
  }

  if (!preview) {
    return (
      <div
        className={cn(
          'flex flex-col h-full items-center justify-center p-[var(--spacing-md)] text-center bg-white',
          className,
        )}
      >
        <div className="w-8 h-8 border-2 border-black bg-black mb-4 flex items-center justify-center select-none">
          <span className="text-white text-xs font-bold font-mono">i</span>
        </div>
        <h4 className="text-[var(--font-size-sm)] font-bold uppercase tracking-wider text-[#0d0d0d]">
          SELECT ACTIVE OCCUPIED TABLE
        </h4>
        <p className="mt-2 text-[var(--font-size-xs)] text-[#0d0d0d]/50 max-w-[200px]">
          Click on any occupied table card to preview its current live list total.
        </p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex flex-col h-full bg-white text-[#0d0d0d]',
        className,
      )}
    >
      {/* 1. Header context info */}
      <div className="p-[var(--spacing-md)] border-b-[var(--border-width)] border-[#0d0d0d] flex justify-between items-center bg-white">
        <div>
          <span className="text-[10px] font-bold text-[#ff3b00] uppercase tracking-widest block">
            LIVE PREVIEW
          </span>
          <h3 className="text-[var(--font-size-base)] font-bold uppercase tracking-wider">
            {preview.tableName}
          </h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          ✕
        </Button>
      </div>

      {/* 2. Order items checklist */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-[#f5f5f5]">
        <ul className="flex flex-col divide-y divide-[#0d0d0d]/10" role="list">
          {preview.items.map((line) => (
            <li
              key={line.id}
              className="flex justify-between items-center p-[var(--spacing-md)] bg-white"
            >
              <div>
                <span className="text-[var(--font-size-sm)] font-bold uppercase">
                  {line.name}
                </span>
                <span className="block text-[10px] font-mono text-[#0d0d0d]/40">
                  {line.quantity} × {line.unitPrice} Rupees
                </span>
              </div>
              <PriceDisplay amount={line.totalPrice} size="sm" />
            </li>
          ))}
        </ul>
      </div>

      {/* 3. Pricing Summary block */}
      <div className="p-[var(--spacing-md)] border-t-[var(--border-width)] border-[#0d0d0d] bg-white gap-[var(--spacing-xs)] flex flex-col">
        <div className="flex justify-between text-[var(--font-size-xs)] font-bold text-[#0d0d0d]/50">
          <span>SUBTOTAL</span>
          <PriceDisplay amount={preview.subtotal} size="sm" />
        </div>
        <div className="flex justify-between text-[var(--font-size-xs)] font-bold text-[#0d0d0d]/50">
          <span>TAX ({preview.taxPercent.toFixed(1)}%)</span>
          <PriceDisplay amount={preview.tax} size="sm" />
        </div>
        <div className="flex justify-between items-center text-[var(--font-size-base)] font-bold pt-[var(--spacing-sm)] mt-[var(--spacing-sm)] border-t-[1px] border-dashed border-[#0d0d0d]">
          <span>TOTAL DUE</span>
          <PriceDisplay amount={preview.total} size="md" />
        </div>
      </div>

      {/* 4. Billing entry navigate hooks */}
      <div className="p-[var(--spacing-md)] border-t-[var(--border-width)] border-[#0d0d0d] bg-[#f5f5f5]">
        <Button
          variant="primary"
          fullWidth
          size="lg"
          onClick={() => navigate(`/bill/${preview.orderId}`)}
        >
          GENERATE BILL & PAY
        </Button>
      </div>
    </div>
  )
}
