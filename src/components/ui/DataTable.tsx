import { cn } from '@/utils/cn'

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (row: T) => React.ReactNode
  align?: 'left' | 'right' | 'center'
  width?: string
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  keyExtractor: (row: T) => string
  className?: string
  emptyMessage?: string
}

/**
 * DataTable — industrial row-based list with alternating row colors.
 * No vertical column dividers — only 1px horizontal row separators.
 * Column headers are bold uppercase.
 */
export function DataTable<T>({
  columns,
  rows,
  keyExtractor,
  className,
  emptyMessage = 'No data',
}: DataTableProps<T>) {
  return (
    <div className={cn('w-full border-[var(--border-width)] border-[#0d0d0d]', className)}>
      <table className="w-full border-collapse">
        {/* Header */}
        <thead>
          <tr className="border-b-[var(--border-width)] border-[#0d0d0d] bg-[#0d0d0d]">
            {columns.map((col) => (
              <th
                key={col.key}
                style={{ width: col.width }}
                className={cn(
                  'px-[var(--spacing-md)] py-[var(--spacing-sm)]',
                  'text-[var(--font-size-xs)] font-bold uppercase tracking-wider text-white',
                  col.align === 'right' && 'text-right',
                  col.align === 'center' && 'text-center',
                  col.align !== 'right' && col.align !== 'center' && 'text-left',
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-[var(--spacing-md)] py-[var(--spacing-lg)] text-center
                           text-[var(--font-size-sm)] text-[#0d0d0d]/50"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={keyExtractor(row)}
                className={cn(
                  'border-b-[1px] border-[#0d0d0d]',
                  idx % 2 === 0 ? 'bg-white' : 'bg-[#f5f5f5]',
                  'hover:bg-[#e8e8e8] transition-colors duration-[var(--transition-fast)]',
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-[var(--spacing-md)] py-[var(--spacing-sm)]',
                      'text-[var(--font-size-sm)] text-[#0d0d0d]',
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center',
                    )}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
