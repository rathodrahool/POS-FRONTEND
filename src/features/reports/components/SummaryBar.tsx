import { cn } from '@/utils/cn'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { DailySummary } from '../types/reports.types'

interface SummaryBarProps {
  summary: DailySummary
  className?: string
}

/**
 * SummaryBar — displays key indicators (Sales Volume, Tickets counts, AOV).
 * Heavy black labels, sharp borders, bold rates.
 */
export function SummaryBar({ summary, className }: SummaryBarProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--spacing-gutter)]',
        className,
      )}
    >
      {/* 1. Net Sales Volume */}
      <div className="border-[var(--border-width)] border-[#0d0d0d] bg-white p-[var(--spacing-md)] flex flex-col justify-between">
        <span className="text-[10px] font-bold text-[#0d0d0d]/40 uppercase tracking-wider block">
          TODAY'S NET REVENUE
        </span>
        <PriceDisplay amount={summary.totalSales} size="xl" className="mt-2" />
      </div>

      {/* 2. Total Invoice Count */}
      <div className="border-[var(--border-width)] border-[#0d0d0d] bg-white p-[var(--spacing-md)] flex flex-col justify-between">
        <span className="text-[10px] font-bold text-[#0d0d0d]/40 uppercase tracking-wider block">
          TICKET VOLUMES
        </span>
        <span className="text-[var(--font-size-price)] font-sans font-bold tabular-nums text-black mt-2">
          {summary.totalOrders} ORDERS
        </span>
      </div>

      {/* 3. AOV rate */}
      <div className="border-[var(--border-width)] border-[#0d0d0d] bg-white p-[var(--spacing-md)] flex flex-col justify-between">
        <span className="text-[10px] font-bold text-[#0d0d0d]/40 uppercase tracking-wider block">
          AVERAGE ORDER VALUE
        </span>
        <PriceDisplay amount={summary.averageOrderValue} size="xl" className="mt-2" />
      </div>

      {/* 4. Payment splits */}
      <div className="border-[var(--border-width)] border-[#0d0d0d] bg-white p-[var(--spacing-md)] flex flex-col justify-between">
        <span className="text-[10px] font-bold text-[#0d0d0d]/40 uppercase tracking-wider block border-b-[1px] border-dashed border-black/20 pb-1 mb-[var(--spacing-xs)]">
          PAYMENT CHANNEL SPLITS
        </span>
        <div className="flex flex-col gap-1 text-[11px] font-bold font-mono">
          <div className="flex justify-between">
            <span>CASH:</span>
            <span>{summary.salesByPaymentMethod.CASH} INR</span>
          </div>
          <div className="flex justify-between">
            <span>CARD:</span>
            <span>{summary.salesByPaymentMethod.CARD} INR</span>
          </div>
          <div className="flex justify-between">
            <span>UPI:</span>
            <span>{summary.salesByPaymentMethod.UPI} INR</span>
          </div>
        </div>
      </div>
    </div>
  )
}
