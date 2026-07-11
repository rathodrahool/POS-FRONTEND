import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getDailySummary, getTransactions } from '@/features/reports/api/reports.api'
import { formatPrice } from '@/utils/formatPrice'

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
    <div className="flex flex-col h-full w-full bg-[#f3f3f3] pt-16 relative" style={{ height: '100vh' }}>
      
      {/* Date Toggle Navigation tabs (matches h7.html date control row) */}
      <div className="w-full flex border-b-2 border-black bg-white shrink-0 select-none">
        
        <button
          onClick={() => setDateFilter('today')}
          type="button"
          className={`flex-1 py-4 text-center border-r-2 border-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer outline-none ${
            dateFilter === 'today'
              ? 'bg-[#ff3b00] text-white border-transparent'
              : 'bg-white text-black hover:bg-gray-150'
          }`}
        >
          <span className="material-symbols-outlined !text-[18px]">calendar_today</span>
          TODAY
        </button>

        <button
          onClick={() => setDateFilter('week')}
          type="button"
          className={`flex-1 py-4 text-center border-r-2 border-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer outline-none ${
            dateFilter === 'week'
              ? 'bg-[#ff3b00] text-white border-transparent'
              : 'bg-white text-black hover:bg-gray-150'
          }`}
        >
          <span className="material-symbols-outlined !text-[18px]">date_range</span>
          THIS WEEK
        </button>

        <button
          onClick={() => setDateFilter('pick')}
          type="button"
          className={`flex-1 py-4 text-center font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer outline-none ${
            dateFilter === 'pick'
              ? 'bg-[#ff3b00] text-white border-transparent'
              : 'bg-white text-black hover:bg-gray-150'
          }`}
        >
          <span className="material-symbols-outlined !text-[18px]">event</span>
          PICK A DATE
        </button>

      </div>

      {/* Transaction Cards List area */}
      <div className="flex-1 overflow-y-auto w-full p-4 space-y-4 pb-24 no-scrollbar">
        {isTransactionsLoading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 bg-white border-2 border-black animate-pulse rounded-none"
            />
          ))
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center text-gray-500 font-extrabold uppercase text-xs">
            NO AVAILABLE RECORDED TRANSACTIONS FOR THIS TIMEFRAME.
          </div>
        ) : (
          transactions.map((txn) => {
            const items = getMockItemsForTxn(txn.id, txn.total)
            const hourMinute = new Date(txn.paidAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })

            return (
              <article
                key={txn.id}
                className="bg-white border-2 border-black w-full flex flex-col hover:border-4 hover:border-black transition-all rounded-none"
              >
                {/* Header card info */}
                <div className="border-b-2 border-black bg-[#e2e2e2] p-3 flex justify-between items-center select-none text-xs">
                  <div className="flex items-center gap-4">
                    <span className="font-black text-black">#{txn.orderNumber || txn.id.slice(0, 5)}</span>
                  </div>
                  <span className="font-bold text-gray-500">{hourMinute}</span>
                </div>

                {/* Listing of purchases */}
                <div className="flex flex-col w-full p-3 font-semibold text-xs text-black select-none">
                  {items.map((it, idx) => (
                    <div
                      key={idx}
                      className={`flex justify-between py-2 border-b border-black/10 last:border-b-0 px-1 ${
                        idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'
                      }`}
                    >
                      <span className="uppercase text-black">
                        {it.qty}x {it.name}
                      </span>
                      <span className="font-mono text-black font-bold">
                        {formatPrice(it.price * it.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer totals */}
                <div className="border-t-2 border-black p-3 bg-white flex justify-between items-center select-none text-xs font-bold">
                  <span className="font-extrabold text-black uppercase">
                    TOTAL PAID ({txn.paymentMethod})
                  </span>
                  <span className="font-black text-base text-[#ff3b00] tracking-tight font-mono">
                    {formatPrice(txn.total)}
                  </span>
                </div>

              </article>
            )
          })
        )}
      </div>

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
