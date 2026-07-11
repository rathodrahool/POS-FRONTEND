import { cn } from '@/utils/cn'
import { DataTable, DataTableColumn } from '@/components/ui/DataTable'
import { Badge } from '@/components/ui/Badge'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { formatDate } from '@/utils/formatDate'
import { Transaction } from '../types/reports.types'

interface SalesTableProps {
  transactions: Transaction[]
  className?: string
}

/**
 * SalesTable — lists transaction lines with columns.
 */
export function SalesTable({ transactions, className }: SalesTableProps) {
  // Define grid columns
  const columns: DataTableColumn<Transaction>[] = [
    {
      key: 'orderNumber',
      header: 'TICKET #',
      render: (txn) => <span className="font-mono font-bold">{txn.orderNumber}</span>,
      width: '150px',
    },
    {
      key: 'customerName',
      header: 'CUSTOMER DETAILS',
      render: (txn) => <span className="font-bold uppercase">{txn.customerName}</span>,
    },
    {
      key: 'paidAt',
      header: 'TIMESTAMP',
      render: (txn) => (
        <span className="font-mono text-[#0d0d0d]/60 text-xs">
          {formatDate(new Date(txn.paidAt))}
        </span>
      ),
    },
    {
      key: 'paymentMethod',
      header: 'METHOD',
      align: 'center',
      width: '120px',
      render: (txn) => (
        <Badge
          label={txn.paymentMethod}
          variant={txn.paymentMethod === 'UPI' ? 'accent' : 'free'}
        />
      ),
    },
    {
      key: 'total',
      header: 'VOLUME AMOUNT',
      align: 'right',
      width: '155px',
      render: (txn) => <PriceDisplay amount={txn.total} size="sm" className="font-bold font-mono" />,
    },
  ]

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <h3 className="text-[var(--font-size-sm)] font-bold uppercase tracking-wider text-[#0d0d0d]">
        LATEST PAID TRANSACTIONS
      </h3>
      <DataTable
        columns={columns}
        rows={transactions}
        keyExtractor={(txn) => txn.id}
      />
    </div>
  )
}
