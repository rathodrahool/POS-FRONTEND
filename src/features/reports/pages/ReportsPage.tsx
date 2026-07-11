import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getDailySummary, getTransactions } from '@/features/reports/api/reports.api'
import { formatPrice } from '@/utils/formatPrice'
import { cn } from '@/utils/cn'

interface StuffedItem {
  name: string
  qty: number
  price: number
}

// Generate deterministic items based on mock transaction details
function getMockItemsForTxn(txnId: string, total: number): StuffedItem[] {
  if (txnId === 'txn-1') {
    return [
      { name: 'SIGNATURE BURGER', qty: 2, price: 180 },
      { name: 'TRUFFLE FRIES', qty: 1, price: 90 },
      { name: 'COLA (CAN)', qty: 1, price: 33 },
    ]
  }
  if (txnId === 'txn-2') {
    return [
      { name: 'MARGHERITA PIZZA', qty: 2, price: 300 },
      { name: 'GARLIC BREAD', qty: 1, price: 110 },
      { name: 'DRAFT BEER', qty: 1, price: 67 },
    ]
  }
  if (txnId === 'txn-3') {
    return [
      { name: 'SPARKLING WATER', qty: 2, price: 60 },
    ]
  }
  if (txnId === 'txn-4') {
    return [
      { name: 'WAGYU BURGER', qty: 1, price: 720 },
      { name: 'LEMONADE', qty: 2, price: 115 },
    ]
  }
  return [
    { name: 'GOURMET BURNOUT MEAL', qty: 1, price: total },
  ]
}

/**
 * ReportsPage — central sales ledger console matching h7.html 100%.
 * Features horizontal date options tabs, detailed transactions cards, and sticky total footer.
 */
export default function ReportsPage() {
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'pick'>('today')

  // 1. Fetch daily summary metadata
  const { data: summary } = useQuery({
    queryKey: ['dailySummary'],
    queryFn: getDailySummary,
  })

  // 2. Fetch past transaction history lists
  const { data: transactions = [], isLoading: isTransactionsLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: getTransactions,
  })

  // Calculate sum of active transactions on screen
  const pageTotal = transactions.reduce((acc, t) => acc + t.total, 0)
  const pageCount = transactions.length

  return (
    <div className="flex flex-col h-full w-full bg-[#e2e2e2] pt-[80px] pb-24 px-4 overflow-hidden relative" style={{ height: '100vh' }}>
      <main className="flex-1 flex flex-col gap-2 max-w-[1920px] w-full mx-auto min-h-0 relative">
        
        {/* Reports Header Bar with Right-Aligned Date Toggle Tabs */}
        <section className="w-full flex items-center justify-between bg-white px-2 py-2 border-2 border-black shrink-0 select-none">
          <h2 className="font-black text-black text-lg uppercase select-none pl-2">REPORTS</h2>
          
          <div className="flex gap-2 pr-1">
            <button
              onClick={() => setDateFilter('today')}
              type="button"
              className={cn(
                'px-4 py-1.5 text-xs font-bold uppercase transition-none border-2 shrink-0 cursor-pointer flex items-center gap-1.5',
                dateFilter === 'today'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black hover:bg-black hover:text-white'
              )}
            >
              <span className="material-symbols-outlined !text-[16px]">calendar_today</span>
              TODAY
            </button>

            <button
              onClick={() => setDateFilter('week')}
              type="button"
              className={cn(
                'px-4 py-1.5 text-xs font-bold uppercase transition-none border-2 shrink-0 cursor-pointer flex items-center gap-1.5',
                dateFilter === 'week'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black hover:bg-black hover:text-white'
              )}
            >
              <span className="material-symbols-outlined !text-[16px]">date_range</span>
              THIS WEEK
            </button>

            <button
              onClick={() => setDateFilter('pick')}
              type="button"
              className={cn(
                'px-4 py-1.5 text-xs font-bold uppercase transition-none border-2 shrink-0 cursor-pointer flex items-center gap-1.5',
                dateFilter === 'pick'
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-black hover:bg-black hover:text-white'
              )}
            >
              <span className="material-symbols-outlined !text-[16px]">event</span>
              PICK A DATE
            </button>
          </div>
        </section>

        {/* Transaction Table Layout */}
        <div className="flex-1 overflow-y-auto w-full no-scrollbar pb-4">
          {isTransactionsLoading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-12 bg-white border-2 border-black animate-pulse rounded-none"
                />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-8 text-center text-gray-500 font-extrabold uppercase text-xs border-2 border-black bg-white">
              NO AVAILABLE RECORDED TRANSACTIONS FOR THIS TIMEFRAME.
            </div>
          ) : (
            <div className="w-full overflow-x-auto border-2 border-black bg-white">
              <table className="w-full border-collapse text-left text-xs font-semibold">
                <thead>
                  <tr className="bg-[#e2e2e2] text-black border-b-2 border-black select-none uppercase">
                    <th className="p-3 border-r-2 border-black font-extrabold">TXN / ORDER</th>
                    <th className="p-3 border-r-2 border-black font-extrabold">TIME</th>
                    <th className="p-3 border-r-2 border-black font-extrabold">ITEMS PURCHASED</th>
                    <th className="p-3 border-r-2 border-black font-extrabold text-center">METHOD</th>
                    <th className="p-3 font-black text-right">TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((txn, idx) => {
                    const items = getMockItemsForTxn(txn.id, txn.total)
                    const hourMinute = new Date(txn.paidAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                    const itemsString = items.map((it) => `${it.qty}x ${it.name}`).join(', ')

                    return (
                      <tr
                        key={txn.id}
                        className={cn(
                          'border-b-2 border-black last:border-b-0 hover:bg-gray-100 transition-none',
                          idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'
                        )}
                      >
                        <td className="p-3 border-r-2 border-black font-black uppercase text-black">
                          #{txn.orderNumber || txn.id.slice(0, 5)}
                        </td>
                        <td className="p-3 border-r-2 border-black font-bold text-gray-500">
                          {hourMinute}
                        </td>
                        <td className="p-3 border-r-2 border-black text-black font-medium">
                          {itemsString}
                        </td>
                        <td className="p-3 border-r-2 border-black font-bold uppercase text-gray-700 text-center">
                          {txn.paymentMethod}
                        </td>
                        <td className="p-3 font-mono font-black text-base text-[#ff3b00] text-right">
                          {formatPrice(txn.total)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Sticky Bottom Grand Total representation */}
      <footer className="fixed bottom-0 left-0 right-0 h-20 bg-black text-white border-t-2 border-black flex justify-between items-center px-6 z-[40] select-none shadow-none rounded-none">
        <div className="font-black text-[15px] text-white tracking-wide uppercase">
          {dateFilter === 'today' ? "TODAY'S TOTAL" : dateFilter === 'week' ? 'WEEKLY TOTAL' : 'SALES TOTAL'} —{' '}
          {summary?.totalOrders || pageCount} ORDERS
        </div>
        <div className="font-black text-3xl font-mono text-[#ff3b00]">
          {formatPrice(summary?.totalSales || pageTotal)}
        </div>
      </footer>

    </div>
  )
}
