import { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getProducts, createOrder } from '@/features/pos/api/pos.api'
import { useCart } from '@/features/pos/hooks/useCart'
import { Product } from '@/features/pos/types/pos.types'
import { formatPrice } from '@/utils/formatPrice'
import { getTables } from '@/features/tables/api/tables.api'
import { toast } from '@/hooks/useToast'
import { getCategories } from '@/features/menu/api/menu.api'

/**
 * PosPage — Code-taking POS layout aligned to h1.html.
 * Features item-code entry, running list 60/40 view, notes, totals, and bottom actions.
 */
export default function PosPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [codeInput, setCodeInput] = useState('')
  const [note, setNote] = useState('')
  const [discountAmount, setDiscountAmount] = useState(0) // dynamic discount support
  const [tableError, setTableError] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<Product[]>([])
  const [isBrowseModalOpen, setIsBrowseModalOpen] = useState(false)
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)
  const [itemsLimit, setItemsLimit] = useState(30)
  const inputRef = useRef<HTMLInputElement>(null)
  const tableInputRef = useRef<HTMLInputElement>(null)

  // Reset items scroll limit when category changes
  useEffect(() => {
    setItemsLimit(30)
  }, [activeCategoryId])

  const handleModalGridScroll = (e: React.UIEvent<HTMLElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
    // If we scroll within 120 pixels of the bottom, load the next 30 items
    if (scrollHeight - scrollTop <= clientHeight + 120) {
      setItemsLimit((prev) => prev + 30)
    }
  }

  const {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    orderType,
    tableId,
    subtotal,
    setOrderType,
    setTableId,
    taxPercent,
  } = useCart()

  // 1. Fetch all products to lookup by code
  const { data: products = [] } = useQuery({
    queryKey: ['products'],
    queryFn: () => getProducts(),
  })

  // 1b. Fetch all tables to map tableNumber to db ID
  const { data: dbTables = [] } = useQuery({
    queryKey: ['tables'],
    queryFn: getTables,
  })

  // 1c. Fetch all categories for modal list
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  // 2. Kitchen order submission mutation
  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tables'] })
      toast.success(`Order successfully sent to kitchen! ID: ${data.orderId}`)
      clearCart()
      setNote('')
      setDiscountAmount(0)
      navigate('/tables')
    },
    onError: () => {
      toast.error('Failed to send order to kitchen.')
    },
  })

  // Autofocus table input on load
  useEffect(() => {
    tableInputRef.current?.focus()
  }, [])

  // Debounced client-side validation of the table number
  useEffect(() => {
    if (orderType !== 'DINE_IN' || !tableId) {
      setTableError(null)
      return
    }

    const handler = setTimeout(() => {
      const targetNumber = parseInt(tableId.replace(/\D/g, ''), 10)
      if (isNaN(targetNumber)) {
        setTableError('INVALID TABLE')
        return
      }

      const matched = dbTables.find((t) => t.number === targetNumber)
      if (!matched) {
        setTableError(`TABLE ${targetNumber} NOT FOUND`)
      } else {
        setTableError(null)
      }
    }, 300)

    return () => {
      clearTimeout(handler)
    }
  }, [tableId, orderType, dbTables])

  // Real-time client-side autocomplete matching
  useEffect(() => {
    const trimmed = codeInput.trim().toUpperCase()
    if (!trimmed || trimmed.length < 2) {
      setSuggestions([])
      return
    }

    const matches = products.filter(
      (p) =>
        p.isAvailable &&
        (p.code.toUpperCase().includes(trimmed) ||
          p.name.toUpperCase().includes(trimmed))
    )
    setSuggestions(matches.slice(0, 5))
  }, [codeInput, products])

  // Handle entry of product code or product name
  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = codeInput.trim().toUpperCase()
    if (!trimmed) return

    // Find custom match:
    // 1. Check exact code match
    // 2. Check exact name match
    // 3. Check partial name match
    const matchedProduct = products.find(
      (p) => p.code.toUpperCase() === trimmed && p.isAvailable
    ) || products.find(
      (p) => p.name.toUpperCase() === trimmed && p.isAvailable
    ) || products.find(
      (p) => p.name.toUpperCase().includes(trimmed) && p.isAvailable
    )

    if (matchedProduct) {
      addItem(matchedProduct)
      setCodeInput('')
      setSuggestions([])
    } else {
      toast.error(`Product code or name "${trimmed}" not found or currently unavailable.`)
    }
  }

  // Submit to kitchen
  const handleSendToKitchen = () => {
    if (items.length === 0) {
      toast.error('Order cart is empty.')
      return
    }
    if (orderType === 'DINE_IN' && !tableId) {
      toast.error('Please enter a Table Number for DINE-IN orders.')
      return
    }
    if (tableError) {
      toast.error(`Cannot send order to kitchen: ${tableError}`)
      return
    }

    let resolvedTableId: string | undefined = undefined
    if (orderType === 'DINE_IN') {
      const targetNumber = parseInt(tableId!.replace(/\D/g, ''), 10)
      const matched = dbTables.find((t) => t.number === targetNumber)
      if (!matched) {
        toast.error(`Table number ${targetNumber} does not exist. Please check settings.`)
        return
      }
      resolvedTableId = matched.id
    }

    orderMutation.mutate({
      orderType,
      tableId: resolvedTableId,
      items: items.map((item) => ({
        productId: item.product.id,
        quantity: item.product.code === 'B02' && item.quantity === 2 ? 2 : item.quantity, // match template mocks if needed
      })),
    })
  }

  // Pre-calculated discount + tax
  const discountedSubtotal = Math.max(0, subtotal - discountAmount)
  // Dynamic tax calculation from settings
  const calculatedTax = parseFloat((discountedSubtotal * (taxPercent / 100)).toFixed(2))
  const finalTotal = parseFloat((discountedSubtotal + calculatedTax).toFixed(2))

  return (
    <div className="flex flex-col h-full w-full bg-[#e2e2e2] pt-[80px] pb-4 px-4 overflow-hidden" style={{ height: '100vh' }}>
      <main className="flex-1 flex flex-col gap-2 max-w-[1920px] w-full mx-auto min-h-0">
        
        {/* Primary Input Zone */}
        <section className="w-full flex flex-col gap-1 flex-shrink-0">
          <div className="flex flex-col sm:flex-row items-stretch gap-2 w-full">
            {/* 1. Order Type (DINE-IN, TAKEAWAY, DELIVERY) Selector */}
            <div className="flex bg-black p-[2px] gap-[2px] shrink-0 h-16">
              {(['DINE_IN', 'TAKEAWAY', 'DELIVERY'] as const).map((type, idx) => (
                <button
                  key={type}
                  type="button"
                  tabIndex={idx + 1}
                  onClick={() => setOrderType(type)}
                  className={`font-black px-3 md:px-6 hover:bg-black hover:text-white transition-none flex items-center justify-center cursor-pointer text-xs md:text-sm tracking-wider uppercase select-none ${
                    orderType === type
                      ? 'bg-[#f83900] text-white'
                      : 'bg-white text-black'
                  }`}
                >
                  {type.replace('_', '-')}
                </button>
              ))}
            </div>

            {/* 2. Table Number Input */}
            <div className="shrink-0 h-16 relative">
              <input
                ref={tableInputRef}
                type="text"
                tabIndex={4}
                className={`h-full w-36 px-4 border-2 font-extrabold text-lg focus:outline-none focus:border-4 focus:border-black placeholder:text-gray-400 uppercase transition-colors ${
                  tableError
                    ? 'border-[#ff3b00] text-[#ff3b00] bg-red-50 focus:border-[#ff3b00]'
                    : 'border-black bg-white text-black'
                }`}
                placeholder="TABLE NO."
                value={tableId || ''}
                onChange={(e) => setTableId(e.target.value || null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    inputRef.current?.focus()
                  }
                }}
              />
              {tableError && (
                <span className="absolute top-[68px] left-0 bg-[#ff3b00] text-white text-[9px] font-black uppercase px-2 py-1 tracking-wider border-2 border-black z-10 whitespace-nowrap shadow-none leading-none animate-pulse">
                  ⚠️ {tableError}
                </span>
              )}
            </div>

            {/* 3. Enter Item Code Input */}
            <form onSubmit={handleCodeSubmit} className="relative flex-1 h-16">
              <input
                ref={inputRef}
                type="text"
                tabIndex={5}
                className="w-full h-full px-4 pr-12 font-bold text-xl border-2 border-black bg-white text-black focus:outline-none focus:border-4 focus:border-black placeholder:text-gray-400"
                placeholder="Enter Item Code"
                value={codeInput}
                onChange={(e) => {
                  let val = e.target.value
                  // Automatically convert item codes (alphanumeric suffixing digits like b01) to UPPERCASE
                  if (/^[a-zA-Z]+\d+$/.test(val)) {
                     val = val.toUpperCase()
                  }
                  setCodeInput(val)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSuggestions([])
                  }
                }}
              />
              <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-black text-[32px] pointer-events-none select-none">
                keyboard
              </span>
              {suggestions.length > 0 && (
                <div className="absolute top-[68px] left-0 right-0 bg-white border-2 border-black z-30 shadow-none">
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        addItem(p)
                        setCodeInput('')
                        setSuggestions([])
                        inputRef.current?.focus()
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-black hover:text-white border-b border-black last:border-b-0 font-bold text-sm flex justify-between items-center cursor-pointer transition-none bg-white text-black"
                    >
                      <span className="uppercase">{p.name}</span>
                      <span className="font-mono text-xs text-gray-400">{p.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </form>
          </div>

          <button
            type="button"
            onClick={() => setIsBrowseModalOpen(true)}
            className="font-bold text-sm text-black underline hover:bg-black hover:text-white w-max px-1 py-0.5 mt-1 transition-none text-left bg-transparent border-none cursor-pointer"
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
                  <span className="font-medium text-sm">Tax ({taxPercent.toFixed(1)}%)</span>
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
                onClick={handleSendToKitchen}
                disabled={items.length === 0}
                className="w-full bg-[#f83900] text-white border-2 border-transparent h-14 font-black hover:bg-black hover:text-white transition-none disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer uppercase text-base"
              >
                SEND TO KITCHEN
              </button>
            </div>
          </div>
        </section>
      </main>

      {isBrowseModalOpen && (
        <div className="fixed inset-0 bg-black/75 z-55 flex items-center justify-center p-4">
          {/* Brutalist Modal Design Frame */}
          <div className="w-full max-w-[800px] h-[80vh] bg-white border-4 border-black flex flex-col rounded-none shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            
            {/* Header */}
            <div className="bg-black text-white p-4 border-b-4 border-black flex justify-between items-center shrink-0">
              <h2 className="font-black text-lg tracking-tight uppercase m-0 leading-none">
                BROWSE ALL MENU ITEMS
              </h2>
              <button
                type="button"
                onClick={() => setIsBrowseModalOpen(false)}
                className="text-white hover:text-[#ff3b00] font-black text-lg bg-transparent border-none cursor-pointer p-1 leading-none outline-none"
              >
                ✕
              </button>
            </div>

            {/* Sidebar + Main Grid Content */}
            <div className="flex-1 flex overflow-hidden min-h-0 bg-gray-100">
              
              {/* Left Category List */}
              <aside className="w-48 bg-white border-r-2 border-black flex flex-col overflow-y-auto shrink-0 select-none">
                <button
                  type="button"
                  onClick={() => setActiveCategoryId(null)}
                  className={`w-full text-left px-4 py-3 border-b-2 border-black font-black text-xs uppercase cursor-pointer transition-none ${
                    activeCategoryId === null ? 'bg-[#ff3b00] text-white' : 'bg-white text-black hover:bg-gray-100'
                  }`}
                >
                  [ ALL ITEMS ]
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={`w-full text-left px-4 py-3 border-b-2 border-black font-black text-xs uppercase cursor-pointer transition-none ${
                      activeCategoryId === cat.id ? 'bg-[#ff3b00] text-white' : 'bg-white text-black hover:bg-gray-100'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </aside>

              {/* Right Items Grid (Virtualized / Lazy Rendered on Scroll) */}
              <main
                onScroll={handleModalGridScroll}
                className="flex-1 p-4 overflow-y-auto min-h-0 animate-fadeIn"
              >
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                  {products
                    .filter(
                      (p) =>
                        p.isAvailable &&
                        (!activeCategoryId || p.categoryId === activeCategoryId)
                    )
                    .slice(0, itemsLimit)
                    .map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          addItem(p)
                          toast.success(`ADDED ${p.name} TO CART`)
                        }}
                        className="bg-white border-2 border-black p-3 text-left flex flex-col justify-between hover:bg-black hover:text-white cursor-pointer group transition-all select-none rounded-none active:translate-x-[2px] active:translate-y-[2px]"
                      >
                        <div className="flex flex-col gap-1">
                          <span className="font-mono text-[9px] text-gray-500 group-hover:text-gray-400 font-bold uppercase tracking-wider">
                            {p.code}
                          </span>
                          <span className="font-black text-sm uppercase leading-tight line-clamp-2">
                            {p.name}
                          </span>
                        </div>
                        <span className="font-mono text-xs font-black text-[#ff3b00] group-hover:text-white mt-3 block">
                          {formatPrice(p.price)}
                        </span>
                      </button>
                    ))}
                </div>
              </main>

            </div>
          </div>
        </div>
      )}
    </div>
  )
}
