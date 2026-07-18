import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cn } from '@/utils/cn'
import { TabBar } from '@/components/ui/TabBar'
import { StickyActionBar } from '@/components/ui/StickyActionBar'
import { Button } from '@/components/ui/Button'
import { PriceDisplay } from '@/components/ui/PriceDisplay'
import { OrderType } from '@/types/common.types'
import { OrderItem } from './OrderItem'
import { useCart } from '../hooks/useCart'
import { createOrder } from '../api/pos.api'
import { getTables } from '@/features/tables/api/tables.api'
import { toast } from '@/hooks/useToast'

interface OrderPanelProps {
  className?: string
}

const ORDER_TYPES: { label: string; value: OrderType }[] = [
  { label: 'DINE-IN', value: 'DINE_IN' },
  { label: 'TAKEAWAY', value: 'TAKEAWAY' },
  { label: 'DELIVERY', value: 'DELIVERY' },
]

/**
 * OrderPanel — the POS right-side sidebar.
 * Contains: OrderType selection, full list of items, calculated totals block,
 * and sticky CTA buttons at the bottom.
 */
export function OrderPanel({ className }: OrderPanelProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const {
    items,
    orderType,
    tableId,
    updateQuantity,
    removeItem,
    setOrderType,
    setTableId,
    clearCart,
    subtotal,
    tax,
    total,
    taxPercent,
  } = useCart()

  // Dynamic DB Tables list
  const { data: dbTables = [] } = useQuery({
    queryKey: ['tables'],
    queryFn: getTables,
  })

  // Send Order Mutation
  const checkoutMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tables'] })
      clearCart()
      navigate(`/bill/${data.orderId}`)
    },
  })

  const handleSendToKitchen = () => {
    if (items.length === 0) return
    if (orderType === 'DINE_IN' && !tableId) {
      toast.error('Please select a Table Number for DINE-IN orders.')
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

    checkoutMutation.mutate({
      orderType,
      tableId: resolvedTableId,
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
      })),
    })
  }

  return (
    <div
      className={cn(
        'flex flex-col h-full bg-[#f5f5f5] border-l-[var(--border-width)] border-[#0d0d0d]',
        className,
      )}
    >
      {/* 1. Header Order Type Selection */}
      <div className="p-[var(--spacing-md)] bg-white border-b-[var(--border-width)] border-[#0d0d0d] flex flex-col gap-[var(--spacing-sm)]">
        <TabBar
          tabs={ORDER_TYPES}
          activeTab={orderType}
          onChange={(val) => setOrderType(val as OrderType)}
          className="w-full"
        />

        {orderType === 'DINE_IN' && (
          <div className="flex gap-[var(--spacing-sm)] items-center">
            <span className="text-[var(--font-size-xs)] font-bold text-[#0d0d0d] uppercase">
              TABLE SELECTION:
            </span>
            <select
              value={tableId ?? ''}
              onChange={(e) => setTableId(e.target.value || null)}
              className="flex-1 h-9 px-2 font-bold uppercase tracking-wider text-[var(--font-size-xs)]
                         border-[var(--border-width)] border-[#0d0d0d] rounded-0 bg-white"
            >
              <option value="">SELECT TABLE</option>
              {dbTables.map((table) => (
                <option key={table.id} value={table.number.toString()}>
                  TABLE {table.number}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 2. Items List */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {items.length === 0 ? (
          <div className="h-full flex items-center justify-center p-[var(--spacing-md)] text-center">
            <span className="text-[var(--font-size-sm)] font-bold uppercase tracking-widest text-[#0d0d0d]/30">
              [ EMPTY ORDER CART ]
            </span>
          </div>
        ) : (
          <div className="flex flex-col">
            {items.map((cartItem) => (
              <OrderItem
                key={cartItem.product.id}
                item={cartItem}
                onQuantityChange={(q) => updateQuantity(cartItem.product.id, q)}
                onRemove={() => removeItem(cartItem.product.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 3. Totals Block */}
      <div className="border-t-[var(--border-width)] border-black bg-white p-[var(--spacing-md)] flex flex-col gap-[var(--spacing-xs)]">
        <div className="flex justify-between text-[var(--font-size-sm)]">
          <span className="font-bold text-[#0d0d0d]/40">SUBTOTAL</span>
          <PriceDisplay amount={subtotal} size="sm" />
        </div>
        <div className="flex justify-between text-[var(--font-size-sm)]">
          <span className="font-bold text-[#0d0d0d]/40">TAX ({taxPercent.toFixed(1)}%)</span>
          <PriceDisplay amount={tax} size="sm" />
        </div>
        <div className="flex justify-between items-center text-[var(--font-size-lg)] font-bold pt-[var(--spacing-xs)] mt-[var(--spacing-xs)] border-t-[1px] border-dashed border-[#0d0d0d]">
          <span className="text-[#0d0d0d]">TOTAL AMOUNT</span>
          <PriceDisplay amount={total} size="lg" />
        </div>
      </div>

      {/* 4. Sticky CTA Buttons */}
      <StickyActionBar className="p-0 border-t-0 flex-col sm:flex-row">
        <Button
          variant="secondary"
          size="lg"
          onClick={clearCart}
          disabled={items.length === 0}
          className="flex-1 border-r-0 sm:border-r-[var(--border-width)] border-[#0d0d0d]"
        >
          CLEAR
        </Button>
        <Button
          variant="danger"
          size="lg"
          onClick={handleSendToKitchen}
          disabled={items.length === 0 || checkoutMutation.isPending}
          className="flex-2"
        >
          {checkoutMutation.isPending ? 'SENDING...' : 'SEND TO KITCHEN'}
        </Button>
      </StickyActionBar>
    </div>
  )
}
