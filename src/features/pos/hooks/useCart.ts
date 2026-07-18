import { useCartStore } from '../store/cart.store'
import { useSettingsStore } from '@/features/settings/store/settings.store'

/**
 * Hook interface wrapper to expose core cart details.
 * Prevents multiple stores import creep in pos components.
 */
export function useCart() {
  const items = useCartStore((s) => s.items)
  const orderType = useCartStore((s) => s.orderType)
  const tableId = useCartStore((s) => s.tableId)

  // Actions
  const addItem = useCartStore((s) => s.addItem)
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQuantity = useCartStore((s) => s.updateQuantity)
  const setOrderType = useCartStore((s) => s.setOrderType)
  const setTableId = useCartStore((s) => s.setTableId)
  const clearCart = useCartStore((s) => s.clearCart)

  // Settings
  const taxPercent = useSettingsStore((s) => s.taxPercent)

  // Calcs computed dynamically from the reactive taxPercent setting
  const subtotal = useCartStore((s) => s.getCartSubtotal())
  const tax = subtotal * (taxPercent / 100)
  const total = subtotal + tax

  return {
    items,
    orderType,
    tableId,
    addItem,
    removeItem,
    updateQuantity,
    setOrderType,
    setTableId,
    clearCart,
    subtotal,
    tax,
    total,
    taxPercent,
  }
}
