import { cn } from '@/utils/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { Table } from '../types/table.types'
import { TableCard } from './TableCard'

interface TableGridProps {
  tables: Table[]
  selectedTableId: string | null
  onSelectTable: (id: string | null) => void
  isLoading?: boolean
  className?: string
}

/**
 * Compute the optimal column count so tiles fill the full area
 * with zero empty black cells.
 *
 * Strategy: cols = ceil(sqrt(n)) — keeps the grid as square as possible.
 * e.g.  1 table  → 1 col × 1 row
 *       4 tables → 2 col × 2 row
 *       5 tables → 3 col × 2 row  (last row has 2 tiles but they still stretch)
 *      12 tables → 4 col × 3 row
 *      30 tables → 6 col × 5 row
 */
function computeGrid(n: number): { cols: number; rows: number } {
  if (n <= 0) return { cols: 1, rows: 1 }
  const cols = Math.ceil(Math.sqrt(n))
  const rows = Math.ceil(n / cols)
  return { cols, rows }
}

/**
 * TableGrid — fills the entire available area with table cards.
 * No fixed column count — grid is computed from the actual table count
 * so there is zero empty black space regardless of how many tables exist.
 */
export function TableGrid({
  tables,
  selectedTableId,
  onSelectTable,
  isLoading = false,
  className,
}: TableGridProps) {
  if (isLoading) {
    const { cols, rows } = computeGrid(12) // skeleton uses 12 placeholder tiles
    return (
      <div
        className={cn('gap-[2px] bg-black p-[2px] w-full h-full border-2 border-black animate-pulse responsive-table-grid')}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {Array.from({ length: cols * rows }).map((_, idx) => (
          <div key={idx} className="w-full h-full bg-white animate-pulse" />
        ))}
      </div>
    )
  }

  if (tables.length === 0) {
    return (
      <div className="p-4">
        <EmptyState
          title="NO TABLES CONFIGURED"
          description="Go to SETTINGS → TABLES to add tables."
        />
      </div>
    )
  }

  const { cols, rows } = computeGrid(tables.length)

  return (
    <div
      className={cn('gap-[2px] bg-black p-[2px] w-full h-full border-2 border-black responsive-table-grid', className)}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
      }}
    >
      {tables.map((table) => {
        const balance = table.currentOrderId
          ? table.currentOrderTotal
          : undefined

        return (
          <TableCard
            key={table.id}
            table={table}
            balance={balance}
            isSelected={selectedTableId === table.id}
            onClick={() =>
              onSelectTable(selectedTableId === table.id ? null : table.id)
            }
          />
        )
      })}

      {/* Blank white filler tiles — pad last row so zero black shows */}
      {Array.from({ length: cols * rows - tables.length }).map((_, idx) => (
        <div key={`filler-${idx}`} className="bg-white" />
      ))}
    </div>
  )
}
