import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getTables, getTableOrderPreview } from '@/features/tables/api/tables.api'
import { getProducts } from '@/features/pos/api/pos.api'
import { TableGrid } from '@/features/tables/components/TableGrid'
import { useCartStore } from '@/features/pos/store/cart.store'
import { formatPrice } from '@/utils/formatPrice'
import { createPortal } from 'react-dom'

/**
 * TablesPage — page view loaded at `/tables` and `/tables/:tableId`.
 * Shows dining room grid representation of 30 tables matching h6.html/h8.html.
 * Clicking a FREE table redirects to `/pos` with that table set.
 * Clicking an OCCUPIED table shows the h8.html Order Preview Overlay Modal.
 */
export default function TablesPage() {
  const { tableId: urlTableId } = useParams<{ tableId?: string }>()
  const navigate = useNavigate()

  const { addItem, clearCart, setTableId, setOrderType } = useCartStore()

  // 1. Fetch tables list
  const { data: tables = [], isLoading: isTablesLoading } = useQuery({
    queryKey: ['tables'],
    queryFn: getTables,
  })

  // 2. Fetch products to resolve details for edit actions
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => getProducts(),
  })

  // Resolve active table profile from URL param (e.g. tbl-7)
  const selectedTable = tables.find(
    (t) => `tbl-${t.number}` === urlTableId || t.id === urlTableId
  )

  const activeOrderId = selectedTable?.currentOrderId

  // 3. Fetch active preview order items
  const { data: previewOrder = null, isLoading: isPreviewLoading } = useQuery({
    queryKey: ['orderPreview', activeOrderId],
    queryFn: () => getTableOrderPreview(activeOrderId!),
    enabled: !!activeOrderId,
  })

  // Handle table click
  const handleSelectTable = (tableId: string | null) => {
    if (!tableId) {
      navigate('/tables')
      return
    }

    const clickedTable = tables.find((t) => t.id === tableId)
    if (!clickedTable) return

    if (clickedTable.status === 'FREE') {
      // Direct navigate to /pos on Dine-in mode
      clearCart()
      setTableId(clickedTable.number.toString())
      setOrderType('DINE_IN')
      navigate('/pos')
    } else {
      // Active table -> show details modal
      navigate(`/tables/tbl-${clickedTable.number}`)
    }
  }

  // Reconstruction cart items from active order preview lines
  const handleEditOrder = () => {
    if (!selectedTable || !previewOrder) return
    
    clearCart()
    setTableId(selectedTable.number.toString())
    setOrderType('DINE_IN')

    previewOrder.items.forEach((line) => {
      const match = products.find((p) => p.id === line.productId)
      if (match) {
        // Add item n times
        for (let i = 0; i < line.quantity; i++) {
          addItem(match)
        }
      }
    })

    navigate('/pos')
  }

  return (
    <div className="flex flex-col h-full w-full bg-[#e2e2e2] pt-[80px] pb-[104px] px-4 overflow-y-auto relative" style={{ height: '100vh' }}>
      <main className="flex-1 flex flex-col gap-2 max-w-[1920px] w-full mx-auto min-h-0 relative">
        
        {/* Legend Bar */}
        <section className="w-full flex items-center bg-white border-2 border-black p-2 gap-4 flex-shrink-0 select-none">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[#FF3B00] border border-black"></div>
            <span className="font-bold text-xs uppercase tracking-wider text-black">ACTIVE</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-white border border-black"></div>
            <span className="font-bold text-xs uppercase tracking-wider text-black">FREE</span>
          </div>
        </section>

        {/* Table Grid Container */}
        <section className="w-full flex-1 min-h-0 bg-white">
          <TableGrid
            tables={tables}
            selectedTableId={selectedTable ? selectedTable.id : null}
            onSelectTable={handleSelectTable}
            isLoading={isTablesLoading}
          />
        </section>
      </main>

      {/* Order Preview Overlay Modal (for tableId URL path) - rendered in React Portal for absolute layout isolation */}
      {selectedTable && selectedTable.status === 'OCCUPIED' && createPortal(
        <div
          className="fixed inset-0 bg-[#0d0d0d]/60 flex items-center justify-center p-4 text-black"
          style={{ zIndex: 9999 }}
        >
          <div className="bg-white border-2 border-black w-full max-w-lg flex flex-col shadow-none relative">
            
            {/* Modal Header */}
            <header className="bg-black text-white flex justify-between items-center px-4 py-3 border-b-2 border-black">
              <h2 className="font-bold text-sm tracking-wide uppercase">
                TABLE {selectedTable.number} — Order #{previewOrder?.orderId.replace('order-', '') || '...'}
              </h2>
              <button
                onClick={() => navigate('/tables')}
                className="text-white hover:text-[#f83900] active:scale-95 transition-none p-1 cursor-pointer bg-transparent border-none"
              >
                <span className="material-symbols-outlined font-bold">close</span>
              </button>
            </header>

            {/* Modal Content */}
            {isPreviewLoading ? (
              <div className="p-8 text-center font-bold tracking-wider animate-pulse">
                LOADING ATTACHED BILL DETAILS...
              </div>
            ) : previewOrder ? (
              <div className="bg-white p-0">
                {/* Items list */}
                <ul className="flex flex-col border-b-4 border-black max-h-[300px] overflow-y-auto">
                  {previewOrder.items.map((line) => (
                    <li
                      key={line.id}
                      className="flex justify-between items-center p-4 border-b border-black bg-white hover:bg-gray-100 transition-none"
                    >
                      <div className="flex flex-col">
                        <span className="font-bold text-sm text-black truncate max-w-[200px] uppercase">
                          {line.name}
                        </span>
                        <span className="text-[12px] text-gray-500 font-semibold mt-0.5">
                          x{line.quantity}
                        </span>
                      </div>
                      <span className="font-bold text-black text-base">
                        {formatPrice(line.totalPrice)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Totals Section (10% Tax styling matched back) */}
                <div className="p-4 bg-gray-100 flex flex-col gap-2">
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-gray-700">Subtotal</span>
                    <span className="text-black">{formatPrice(previewOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className="text-gray-700">Tax (10%)</span>
                    <span className="text-black">{formatPrice(previewOrder.tax)}</span>
                  </div>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t-2 border-black">
                    <span className="font-black text-lg text-black">TOTAL</span>
                    <span className="font-black text-2xl text-[#f83900]">
                      {formatPrice(previewOrder.total)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-red-500 font-bold">
                NO ACTIVE BILL RECORD RETRIEVED.
              </div>
            )}

            {/* Modal Footer Actions */}
            <footer className="flex border-t-2 border-black">
              <button
                type="button"
                onClick={handleEditOrder}
                disabled={!previewOrder}
                className="flex-1 bg-white text-black font-bold h-14 uppercase border-r-2 border-black hover:bg-black hover:text-white transition-none cursor-pointer disabled:opacity-50"
              >
                EDIT ORDER
              </button>
              <button
                type="button"
                onClick={() => navigate(`/bill/${activeOrderId}`)}
                disabled={!previewOrder}
                className="flex-1 bg-[#f83900] text-white font-bold h-14 uppercase hover:opacity-90 transition-none cursor-pointer disabled:opacity-50"
              >
                VIEW BILL
              </button>
            </footer>

          </div>
        </div>,
        document.body
      )}

      {/* Footer System Status Bar fixed styling */}
      <footer className="bg-black text-white fixed bottom-0 left-0 w-full z-50 h-20 flex items-center justify-center border-t-4 border-black">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#f83900] font-black text-lg tracking-wider">
          SYSTEM STATUS: OPERATIONAL
        </div>
        <button
          type="button"
          onClick={() => navigate('/pos')}
          className="bg-[#f83900] text-white hover:bg-white hover:text-black font-black px-8 h-12 uppercase active:scale-95 transition-none border-2 border-transparent cursor-pointer"
        >
          OPEN NEW ORDER CARTS
        </button>
      </footer>
    </div>
  )
}
