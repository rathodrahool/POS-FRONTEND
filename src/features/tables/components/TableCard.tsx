import { cn } from '@/utils/cn'
import { Table } from '../types/table.types'
import { formatPrice } from '@/utils/formatPrice'

interface TableCardProps {
  table: Table
  isSelected: boolean
  onClick: () => void
  balance?: number // optional balance to show
  className?: string
}

/**
 * TableCard — represents a single physical table.
 * Aligned with h6.html / h8.html.
 * Free = white surface, big number, hover:bg-black hover:text-white
 * Active = #FF3B00 orange bg, white text, table number + balance
 */
export function TableCard({
  table,
  isSelected,
  onClick,
  balance,
  className,
}: TableCardProps) {
  const isOccupied = table.status === 'OCCUPIED'

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full aspect-square flex flex-col items-center justify-center p-2 transition-none cursor-pointer select-none border-2 border-black outline-none',
        isOccupied
          ? 'bg-[#FF3B00] text-white hover:opacity-95'
          : 'bg-white text-black hover:bg-black hover:text-white',
        isSelected && 'ring-4 ring-black ring-inset z-10',
        className
      )}
      aria-label={`Table ${table.number}, currently ${table.status}`}
    >
      <span className="text-4xl md:text-5xl font-black leading-none uppercase">
        {table.number}
      </span>
      {isOccupied && balance !== undefined && (
        <span className="font-bold text-sm md:text-base leading-none mt-2">
          {formatPrice(balance)}
        </span>
      )}
    </button>
  )
}
