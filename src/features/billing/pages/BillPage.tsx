import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getBillByOrderId, payBill } from '@/features/billing/api/billing.api'
import { PaymentMethod } from '@/types/common.types'
import { formatPrice } from '@/utils/formatPrice'
import PosPage from '@/features/pos/pages/PosPage'
import { toast } from '@/hooks/useToast'

/**
 * BillPage — preview check invoice and payment overlay `/bill/:orderId`.
 * Renders floating brutalist modal receipt matching h5.html design.
 */
export default function BillPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  
  // Local payment method selection state (defaults to CARD)
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('CARD')

  // 1. Fetch invoice bill details
  const { data: bill, isLoading: isBillLoading } = useQuery({
    queryKey: ['bill', orderId],
    queryFn: () => getBillByOrderId(orderId!),
    enabled: !!orderId,
  })

  // 2. Pay mutation
  const payMutation = useMutation({
    mutationFn: (method: PaymentMethod) =>
      payBill(orderId!, {
        paymentMethod: method,
        amountPaid: bill?.total || 0,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bill', orderId] })
      queryClient.invalidateQueries({ queryKey: ['tables'] })
    },
  })

  // Determine close actions
  const handleCloseOrder = () => {
    if (!bill) return
    if (!bill.isPaid) {
      // Execute payment for current selected method, then nav to tables
      payMutation.mutate(selectedMethod, {
        onSuccess: () => {
          navigate('/tables')
        },
      })
    } else {
      navigate('/tables')
    }
  }

  // Handle printing mockup
  const handlePrintMock = () => {
    toast.info('PRINTING CHECK RECEIPT...')
  }

  if (isBillLoading) {
    return (
      <div className="w-screen h-screen bg-black flex items-center justify-center text-white font-bold tracking-wider animate-pulse uppercase">
        RETRIEVING INVOICE AND TRANSACTION CHECKS...
      </div>
    )
  }

  if (!bill) {
    return (
      <div className="w-screen h-screen bg-black flex flex-col items-center justify-center gap-4 text-[#ff3b00] font-black uppercase">
        <span>ERROR: INVOICE IDENTIFIER NOT FOUND</span>
        <button
          onClick={() => navigate('/tables')}
          className="border-2 border-white px-4 py-2 text-white hover:bg-white hover:text-black cursor-pointer font-bold text-xs uppercase"
        >
          BACK TO DASHBOARD
        </button>
      </div>
    )
  }

  // Check if Happy Hour or general discount applies
  const sampleDiscount = bill.subtotal - bill.total + bill.tax
  const hasDiscount = sampleDiscount > 0.01

  return (
    <div className="relative w-full h-screen overflow-hidden">
      
      {/* Background Layer: Deeply dimmed POS backdrop */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none select-none grayscale">
        <PosPage />
      </div>

      {/* Mask mask layer */}
      <div className="absolute inset-0 bg-[#0d0d0d] opacity-70 z-10 pointer-events-none" />

      {/* Modal Wrapper Frame */}
      <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
        
        {/* The Card Modal Container */}
        <div className="w-full max-w-[400px] bg-white border-2 border-black flex flex-col shadow-none rounded-none relative max-h-[90vh]">
          
          {/* Header section */}
          <header className="bg-black text-white p-4 border-b-2 border-black flex justify-between items-start rounded-none">
            <div className="flex flex-col">
              <h1 className="font-black text-lg tracking-tight m-0 uppercase leading-none">
                BILL INFO
              </h1>
              <p className="text-[11px] text-gray-400 font-bold uppercase mt-1 leading-none">
                {bill.tableNumber ? `TABLE ${bill.tableNumber}` : 'TAKEAWAY'} — ORDER #{bill.orderNumber || bill.id.slice(0, 5)}
              </p>
            </div>
            <button
              onClick={() => navigate('/tables')}
              className="text-white hover:text-[#ff3b00] font-black text-sm bg-transparent border-none cursor-pointer p-1 leading-none outline-none"
              aria-label="Cancel check display"
            >
              ✕
            </button>
          </header>

          {/* Itemized List (Scrollable) */}
          <main className="flex-1 overflow-y-auto bg-white p-4 space-y-0 min-h-[150px]">
            {bill.items.map((line, idx) => (
              <div
                key={line.id}
                className={`flex justify-between items-center py-2 px-1 border-b border-black font-semibold text-xs rounded-none ${
                  idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'
                }`}
              >
                <span className="text-black uppercase">
                  {line.name} <span className="font-bold text-gray-400 ml-2">x{line.quantity}</span>
                </span>
                <span className="font-mono text-black font-bold">
                  {formatPrice(line.totalPrice)}
                </span>
              </div>
            ))}

            {/* Discount row row representation */}
            {hasDiscount && (
              <div className="flex justify-between items-center py-2 px-1 border-b border-black font-bold text-xs mt-3">
                <span className="text-[#ff3b00] uppercase">HAPPY HOUR DISCOUNT</span>
                <span className="font-mono text-[#ff3b00]">-{formatPrice(sampleDiscount)}</span>
              </div>
            )}
          </main>

          {/* Totals Block */}
          <div className="bg-white p-4 border-t-2 border-black border-b-2 border-black flex flex-col gap-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-black uppercase">SUBTOTAL</span>
              <span className="font-mono text-black">{formatPrice(bill.subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-black uppercase">TAX ({bill.taxPercent.toFixed(1)}%)</span>
              <span className="font-mono text-black">{formatPrice(bill.tax)}</span>
            </div>
            <div className="flex justify-between items-end pt-2 border-t border-black">
              <span className="font-black text-sm text-black uppercase">TOTAL DUE</span>
              <span className="font-black text-3xl font-bold tracking-tight text-[#ff3b00] font-mono leading-none">
                {formatPrice(bill.total)}
              </span>
            </div>
          </div>

          {/* Payment Selection Selector block */}
          <div className="p-4 bg-white border-b-2 border-black">
            <p className="font-black text-[10px] text-gray-400 uppercase mb-2">
              {bill.isPaid ? 'PAID IN FULL VIA:' : 'MARK AS PAID VIA:'}
            </p>
            <div className="flex w-full select-none">
              {(['CASH', 'CARD', 'UPI'] as PaymentMethod[]).map((method) => {
                const isSelected = bill.isPaid
                  ? bill.paymentMethod === method
                  : selectedMethod === method

                return (
                  <button
                    key={method}
                    type="button"
                    disabled={bill.isPaid || payMutation.isPending}
                    onClick={() => setSelectedMethod(method)}
                    className={`flex-1 h-12 border-2 border-black font-extrabold text-xs uppercase cursor-pointer transition-colors shadow-none rounded-none -ml-[2px] outline-none ${
                      isSelected
                        ? 'bg-[#ff3b00] text-white border-[#ff3b00] z-10'
                        : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    {method}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Footer Action buttons */}
          <footer className="flex h-16 w-full shrink-0 select-none">
            <button
              onClick={handlePrintMock}
              type="button"
              className="flex-1 flex items-center justify-center bg-white text-black border-r-2 border-black hover:bg-gray-50 cursor-pointer rounded-none border-none outline-none font-bold text-xs gap-1 border-t-2"
            >
              <span className="material-symbols-outlined !text-[18px]">print</span>
              <span className="uppercase tracking-widest font-black">PRINT BILL</span>
            </button>
            <button
              onClick={handleCloseOrder}
              disabled={payMutation.isPending}
              type="button"
              className="flex-1 flex items-center justify-center bg-black text-white hover:bg-[#ff3b00] cursor-pointer rounded-none border-none outline-none font-bold text-xs gap-1 border-t-2"
            >
              <span className="material-symbols-outlined !text-[18px]">check_circle</span>
              <span className="uppercase tracking-widest font-black">
                {payMutation.isPending ? 'PROCESSING...' : bill.isPaid ? 'CLOSE ORDER' : 'PAY & CLOSE'}
              </span>
            </button>
          </footer>

        </div>

      </div>

    </div>
  )
}
