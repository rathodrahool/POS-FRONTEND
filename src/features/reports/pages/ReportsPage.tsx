import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getDailySummary, getTransactions } from '@/features/reports/api/reports.api'
import { formatPrice } from '@/utils/formatPrice'
import { cn } from '@/utils/cn'


/**
 * ReportsPage — central sales ledger console matching h7.html 100%.
 * Features horizontal date options tabs, detailed transactions cards, and sticky total footer.
 */
export default function ReportsPage() {
  const [dateFilter, setDateFilter] = useState<'today' | 'week' | 'pick'>('today')
  const [expandedTxnId, setExpandedTxnId] = useState<string | null>(null)
  
  // Custom Date Picker Range Dates (YYYY-MM-DD format for input bounds)
  const [customDateFrom, setCustomDateFrom] = useState(() => new Date().toISOString().split('T')[0])
  const [customDateTo, setCustomDateTo] = useState(() => new Date().toISOString().split('T')[0])

  const toggleExpand = (txnId: string) => {
    setExpandedTxnId(expandedTxnId === txnId ? null : txnId)
  }

  // Compute date strings to pass to API based on active filter
  let activeDateFrom: string | undefined
  let activeDateTo: string | undefined

  if (dateFilter === 'today') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    activeDateFrom = today.toISOString()
    
    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)
    activeDateTo = todayEnd.toISOString()
  } else if (dateFilter === 'week') {
    const start = new Date()
    start.setDate(start.getDate() - 7)
    start.setHours(0, 0, 0, 0)
    activeDateFrom = start.toISOString()
    
    const todayEnd = new Date()
    todayEnd.setHours(23, 59, 59, 999)
    activeDateTo = todayEnd.toISOString()
  } else {
    // custom date pick range
    const start = new Date(customDateFrom)
    start.setHours(0, 0, 0, 0)
    activeDateFrom = start.toISOString()
    
    const end = new Date(customDateTo)
    end.setHours(23, 59, 59, 999)
    activeDateTo = end.toISOString()
  }

  // 1. Fetch daily summary metadata
  const { data: summary } = useQuery({
    queryKey: ['dailySummary', activeDateFrom, activeDateTo],
    queryFn: () => getDailySummary({ dateFrom: activeDateFrom, dateTo: activeDateTo }),
    staleTime: 0,
  })

  // 2. Fetch past transaction history lists
  const { data: transactions = [], isLoading: isTransactionsLoading } = useQuery({
    queryKey: ['transactions', activeDateFrom, activeDateTo],
    queryFn: () => getTransactions({ dateFrom: activeDateFrom, dateTo: activeDateTo }),
    staleTime: 0,
  })

  // Calculate sum of active transactions on screen
  const pageTotal = transactions.reduce((acc, t) => acc + t.total, 0)
  const pageCount = transactions.length

  return (
    <div className="flex flex-col h-full w-full bg-[#e2e2e2] pt-[80px] pb-24 px-4 overflow-hidden relative" style={{ height: '100vh' }}>
      <main className="flex-1 flex flex-col gap-2 max-w-[1920px] w-full mx-auto min-h-0 relative">
        
        {/* Reports Header Bar with Right-Aligned Date Toggle Tabs */}
        <section className="w-full flex flex-col sm:flex-row sm:items-center justify-between bg-white px-2 py-2 gap-2 border-2 border-black shrink-0 select-none">
          <h2 className="font-black text-black text-lg uppercase select-none pl-2">REPORTS</h2>
          
          <div className="flex flex-wrap gap-2 pr-1 items-center">
            {dateFilter === 'pick' && (
              <div className="flex items-center gap-1 bg-[#f0f0f0] border-2 border-black px-2 py-1 select-text animate-fadeIn">
                <input
                  type="date"
                  value={customDateFrom}
                  onChange={(e) => setCustomDateFrom(e.target.value)}
                  className="font-mono text-xs font-black text-black outline-none border-none bg-transparent cursor-pointer uppercase"
                />
                <span className="font-black text-xs px-1 text-black select-none">TO</span>
                <input
                  type="date"
                  value={customDateTo}
                  onChange={(e) => setCustomDateTo(e.target.value)}
                  className="font-mono text-xs font-black text-black outline-none border-none bg-transparent cursor-pointer uppercase"
                />
              </div>
            )}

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
                    const items = txn.items ?? []
                    const hourMinute = new Date(txn.paidAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                    const itemsString = items
                      .map((it) => `${it.quantity}x ${it.name}`)
                      .join(', ')

                    const isExpanded = expandedTxnId === txn.id

                    return (
                      <tr
                        key={txn.id}
                        onClick={() => toggleExpand(txn.id)}
                        className={cn(
                          'border-b-2 border-black last:border-b-0 transition-none cursor-pointer',
                          isExpanded
                            ? 'bg-[#ff3b00]/10 hover:bg-[#ff3b00]/15'
                            : idx % 2 === 1
                            ? 'bg-gray-50 hover:bg-gray-100'
                            : 'bg-white hover:bg-gray-100'
                        )}
                      >
                        <td className="p-3 border-r-2 border-black font-black uppercase text-black">
                          #{txn.orderNumber || txn.id.slice(0, 5)}
                        </td>
                        <td className="p-3 border-r-2 border-black font-bold text-gray-500">
                          {hourMinute}
                        </td>
                        <td className="p-3 border-r-2 border-black text-black font-semibold">
                          <div className={cn(
                            "grid transition-all duration-300 ease-in-out",
                            isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                          )}>
                            <div className="overflow-hidden">
                              <div className="flex flex-col gap-1.5 py-1">
                                {items.map((line, lIdx) => (
                                  <div key={lIdx} className="flex justify-between items-center border-b border-black/5 last:border-b-0 py-1 hover:bg-black/5 px-1 animate-fadeIn">
                                    <span className="uppercase text-black font-bold">{line.quantity}x {line.name}</span>
                                    <span className="font-mono text-gray-700 font-bold">{formatPrice(line.totalPrice)}</span>
                                  </div>
                                ))}
                                <div className="flex items-center justify-center pt-1 gap-1 text-[10px] text-gray-400 font-black uppercase">
                                  <span>FOLD DETAILS</span>
                                  <span className="material-symbols-outlined text-[14px] font-bold">expand_less</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          {!isExpanded && (
                            <div className="flex items-center justify-between w-full h-full">
                              <span className="truncate max-w-[420px]">
                                {itemsString}
                              </span>
                              <span className="material-symbols-outlined text-[18px] text-gray-500 font-bold shrink-0 pl-2">expand_more</span>
                            </div>
                          )}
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
