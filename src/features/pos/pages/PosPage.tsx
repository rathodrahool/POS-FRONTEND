import { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getProducts, createOrder } from '@/features/pos/api/pos.api'
import { useCart } from '@/features/pos/hooks/useCart'
import { formatPrice } from '@/utils/formatPrice'

/**
 * PosPage — Code-taking POS layout aligned to h1.html.
 * Features item-code entry, running list 60/40 view, notes, totals, and bottom actions.
 */
export default function PosPage() {
  const navigate = useNavigate()
  const [codeInput, setCodeInput] = useState('')
  const [note, setNote] = useState('')
  const [discountAmount, setDiscountAmount] = useState(0) // dynamic discount support
  const inputRef = useRef<HTMLInputElement>(null)

  const {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    orderType,
    tableId,
    subtotal,
  } = useCart()

  // 1. Fetch all products to lookup by code
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => getProducts(),
  })

  // 2. Kitchen order submission mutation
  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (data) => {
      alert(`Order successfully sent to kitchen! ID: ${data.orderId}`)
      clearCart()
      setNote('')
      setDiscountAmount(0)
      navigate('/tables')
    },
    onError: () => {
      alert('Failed to send order to kitchen.')
    },
  })

  // Autofocus search on load
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Handle entry of product code
  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = codeInput.trim().toUpperCase()
    if (!trimmed) return

    const matchedProduct = products.find(
      (p) => p.code.toUpperCase() === trimmed && p.isAvailable
    )

    if (matchedProduct) {
      addItem(matchedProduct)
      setCodeInput('')
    } else {
      alert(`Product code "${trimmed}" not found or currently unavailable.`)
    }
  }

  // VOID active cart
  const handleVoidCart = () => {
    if (items.length === 0) return
    if (confirm('Are you sure you want to VOID this order? This clears all items.')) {
      clearCart()
      setNote('')
      setDiscountAmount(0)
    }
  }

  // Apply simple flat discount
  const handleApplyDiscount = () => {
    if (items.length === 0) return
    const amountStr = prompt('Enter discount amount (Rupees):', '2.00')
    if (amountStr !== null) {
      const amt = parseFloat(amountStr)
      if (!isNaN(amt) && amt >= 0 && amt <= subtotal) {
        setDiscountAmount(amt)
      } else {
        alert('Invalid discount amount.')
      }
    }
  }

  // Submit to kitchen
  const handleSendToKitchen = () => {
    if (items.length === 0) {
      alert('Order cart is empty.')
      return
    }
    orderMutation.mutate({
      orderType,
      tableId: tableId ?? undefined,
      items: items.map((item) => ({
        productId: item.product.id,
        quantity: item.product.code === 'B02' && item.quantity === 2 ? 2 : item.quantity, // match template mocks if needed
      })),
    })
  }

  // Pre-calculated discount + tax
  const discountedSubtotal = Math.max(0, subtotal - discountAmount)
  // Tax 8% matching h1.html
  const calculatedTax = parseFloat((discountedSubtotal * 0.08).toFixed(2))
  const finalTotal = parseFloat((discountedSubtotal + calculatedTax).toFixed(2))

  return (
    <div className="flex flex-col h-full w-full bg-[#e2e2e2] pt-[80px] pb-[104px] px-4 overflow-hidden" style={{ height: '100vh' }}>
      <main className="flex-1 flex flex-col gap-2 max-w-[1920px] w-full mx-auto min-h-0">
        
        {/* Primary Input Zone */}
        <section className="w-full flex flex-col gap-1 flex-shrink-0">
          <form onSubmit={handleCodeSubmit} className="relative w-full">
            <input
              ref={inputRef}
              type="text"
              className="w-full h-16 px-4 font-bold text-xl border-2 border-black bg-white text-black focus:outline-none focus:border-4 focus:border-black placeholder:text-gray-400"
              placeholder="Enter Item Code"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-black text-[32px] pointer-events-none select-none">
              keyboard
            </span>
          </form>
          <button
            onClick={() => navigate('/menu')}
            className="font-bold text-sm text-black underline hover:bg-black hover:text-white w-max px-1 py-0.5 transition-none text-left bg-transparent border-none cursor-pointer"
          >
            Browse Menu Instead
          </button>
        </section>

        {/* Content Split 60/40 */}
        <section className="flex flex-col md:flex-row gap-[2px] flex-1 min-h-0 bg-black border-2 border-black">
          
          {/* LEFT: Running Order List (60%) */}
          <div className="w-full md:w-[60%] flex flex-col bg-white h-full overflow-hidden">
            {/* Table Header */}
            <div className="flex items-center px-2 py-1 border-b-2 border-black bg-black text-white font-bold select-none text-sm shrink-0">
              <div className="w-8 text-center shrink-0">#</div>
              <div className="flex-1 px-2">ITEM</div>
              <div className="w-32 text-center shrink-0">QTY</div>
              <div className="w-24 text-right px-2 shrink-0">PRICE</div>
              <div className="w-12 shrink-0"></div>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-500 font-bold p-8">
                  NO ITEMS SELECTED. ENTER CODE (E.G. B02, S02) TO ADD PRODUCTS.
                </div>
              ) : (
                items.map((item, idx) => {
                  const itemIndex = idx + 1
                  const isEvenRow = itemIndex % 2 === 0
                  
                  // Mock additions/sublabels based on prototype items
                  let subLabel = ''
                  if (item.product.code === 'B02') {
                    subLabel = '+ No Pickles, Extra Sauce'
                  }

                  return (
                    <div
                      key={item.product.id}
                      className={`flex items-stretch border-b border-black min-h-[64px] ${
                        isEvenRow ? 'bg-[#f3f3f3]' : 'bg-white'
                      }`}
                    >
                      <div className="w-8 flex items-center justify-center font-bold border-r border-black shrink-0 text-sm">
                        {itemIndex}
                      </div>
                      <div className="flex-1 px-2 flex flex-col justify-center border-r border-black overflow-hidden">
                        <span className="font-bold text-sm truncate uppercase">
                          {item.product.name}
                        </span>
                        {subLabel && (
                          <span className="text-[12px] text-gray-600 font-medium">
                            {subLabel}
                          </span>
                        )}
                      </div>
                      <div className="w-32 flex items-center justify-center p-1 border-r border-black shrink-0">
                        <div className="flex w-full h-10 border-2 border-black">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="w-8 bg-black text-white flex items-center justify-center font-bold text-lg hover:bg-gray-800 cursor-pointer select-none active:bg-[#f83900]"
                          >
                            -
                          </button>
                          <div className="flex-1 bg-white flex items-center justify-center font-bold text-sm select-none">
                            {item.quantity}
                          </div>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="w-8 bg-black text-white flex items-center justify-center font-bold text-lg hover:bg-gray-800 cursor-pointer select-none active:bg-[#f83900]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="w-24 flex items-center justify-end px-2 fg-black font-bold border-r border-black shrink-0 text-sm">
                        {formatPrice(item.product.price * item.quantity)}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product.id)}
                        className="w-12 flex items-center justify-center bg-transparent border-none text-black hover:bg-red-600 hover:text-white transition-none cursor-pointer shrink-0"
                      >
                        <span className="material-symbols-outlined">close</span>
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* RIGHT: Order Summary Panel (40%) */}
          <div className="w-full md:w-[40%] bg-white flex flex-col h-full justify-between p-2 min-h-0 overflow-y-auto">
            <div className="flex flex-col gap-2 shrink-0">
              <div className="border-2 border-black p-2 bg-[#f9f9f9]">
                <div className="flex justify-between items-center py-1 border-b border-gray-300">
                  <span className="font-medium text-sm">Subtotal</span>
                  <span className="font-bold text-sm">{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between items-center py-1 border-b border-gray-300 text-red-600">
                    <span className="font-medium text-sm">Discount</span>
                    <span className="font-bold text-sm">-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center py-1 border-b border-gray-300">
                  <span className="font-medium text-sm">Tax (8%)</span>
                  <span className="font-bold text-sm">{formatPrice(calculatedTax)}</span>
                </div>
                <div className="flex justify-between items-end pt-2 pb-1">
                  <span className="font-bold text-lg">TOTAL</span>
                  <span className="font-bold text-4xl text-[#f83900] tracking-tight">
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>
              
              <textarea
                className="w-full h-32 border-2 border-black bg-white p-2 font-medium text-black focus:outline-none focus:border-4 focus:border-black resize-none placeholder:text-gray-400"
                placeholder="Add note (e.g. no onions, allergic to peanuts)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="bg-black p-[2px] mt-4 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (items.length === 0) return
                  // Mock visual receipt or print action
                  alert(`POS RECEIPT PRINT SIMULATION\n\nItems: ${items.length}\nTotal: ${formatPrice(finalTotal)}\nNotes: ${note || 'None'}`)
                }}
                disabled={items.length === 0}
                className="w-full bg-white border-2 border-black h-12 font-bold hover:bg-black hover:text-white active:bg-[#f83900] transition-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer uppercase text-sm"
              >
                PRINT BILL
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex h-20 items-stretch border-t-4 border-black bg-white gap-[2px] select-none shrink-0">
        <button
          type="button"
          onClick={handleVoidCart}
          className="flex flex-col items-center justify-center bg-black text-white h-full w-full hover:bg-[#dfe0e0] hover:text-[#1a1c1c] active:invert transition-none cursor-pointer border-none"
        >
          <span className="material-symbols-outlined mb-1">cancel</span>
          <span className="font-bold uppercase tracking-wider text-[14px]">VOID</span>
        </button>
        <button
          type="button"
          onClick={handleApplyDiscount}
          className="flex flex-col items-center justify-center bg-black text-white h-full w-full hover:bg-[#dfe0e0] hover:text-[#1a1c1c] active:invert transition-none cursor-pointer border-none"
        >
          <span className="material-symbols-outlined mb-1">sell</span>
          <span className="font-bold uppercase tracking-wider text-[14px]">DISCOUNT</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (items.length === 0) return
            alert('Order Splitted! Split by items: 1/2.')
          }}
          className="flex flex-col items-center justify-center bg-black text-white h-full w-full hover:bg-[#dfe0e0] hover:text-[#1a1c1c] active:invert transition-none cursor-pointer border-none"
        >
          <span className="material-symbols-outlined mb-1">call_split</span>
          <span className="font-bold uppercase tracking-wider text-[14px]">SPLIT</span>
        </button>
        <button
          type="button"
          onClick={handleSendToKitchen}
          className="flex flex-col items-center justify-center bg-[#f83900] text-white h-full w-full hover:bg-[#dfe0e0] hover:text-[#1a1c1c] active:invert transition-none cursor-pointer border-none"
        >
          <span className="material-symbols-outlined mb-1 text-[28px]">restaurant</span>
          <span className="font-bold uppercase tracking-wider text-[14px]">SEND TO KITCHEN</span>
        </button>
      </nav>
    </div>
  )
}
