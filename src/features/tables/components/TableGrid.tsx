import { cn } from '@/utils/cn'
import { EmptyState } from '@/components/ui/EmptyState'
import { Table } from '../types/table.types'
import { TableCard } from './TableCard'
import { MOCK_ORDER_PREVIEWS } from '../mocks/tables.mock'

interface TableGridProps {
  tables: Table[]
  selectedTableId: string | null
  onSelectTable: (id: string | null) => void
  isLoading?: boolean
  className?: string
}

/**
 * TableGrid — responsive grid containing status table cards.
 */
export function TableGrid({
  tables,
  selectedTableId,
  onSelectTable,
  isLoading = false,
  className,
}: TableGridProps) {
  if (isLoading) {
    return (
      <div className={cn('grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 xl:grid-cols-12 gap-[2px] bg-black p-[2px] w-full border-2 border-black animate-pulse')}>
        {Array.from({ length: 12 }).map((_, idx) => (
          <div
            key={idx}
            className="aspect-square bg-white border border-black animate-pulse"
          />
        ))}
      </div>
    )
  }

  if (tables.length === 0) {
    return (
      <div className="p-4">
        <EmptyState
          title="NO TABLES CONFIGURED"
          description="Access server dashboard config files to define layout mappings."
          icon="🪑"
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-12 gap-[2px] bg-black p-[2px] w-full border-2 border-black',
        className,
      )}
    >
      {tables.map((table) => {
        const balance = table.currentOrderId 
          ? MOCK_ORDER_PREVIEWS[table.currentOrderId]?.total 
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
    </div>
  )
}
