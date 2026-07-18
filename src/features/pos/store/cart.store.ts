import { create } from 'zustand'
import { withDevtools } from '@/lib/zustand'
import { OrderType } from '@/types/common.types'
import { CartItem, Product } from '../types/pos.types'
import { useSettingsStore } from '@/features/settings/store/settings.store'

interface CartStore {
  items: CartItem[]
  orderType: OrderType
  tableId: string | null
  
  // Actions
  addItem: (product: Product) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  setOrderType: (type: OrderType) => void
  setTableId: (tableId: string | null) => void
  clearCart: () => void

  // Computations (done in components but selectors help)
  getCartSubtotal: () => number
  getCartTax: () => number
  getCartTotal: () => number
}

export const useCartStore = create<CartStore>()(
  withDevtools(
    (set, get) => ({
      items: [],
      orderType: 'DINE_IN',
      tableId: null,

      addItem: (product) =>
        set((state) => {
          const existingIndex = state.items.findIndex(
            (item) => item.product.id === product.id,
          )
          if (existingIndex > -1) {
            const updatedItems = [...state.items]
            updatedItems[existingIndex].quantity += 1
            return { items: updatedItems }
          }
          return { items: [...state.items, { product, quantity: 1 }] }
        }, false, 'cart/addItem'),

      removeItem: (productId) =>
        set(
          (state) => ({
            items: state.items.filter((item) => item.product.id !== productId),
          }),
          false,
          'cart/removeItem',
        ),

      updateQuantity: (productId, quantity) =>
        set(
          (state) => {
            if (quantity <= 0) {
              return {
                items: state.items.filter((item) => item.product.id !== productId),
              }
            }
            return {
              items: state.items.map((item) =>
                item.product.id === productId ? { ...item, quantity } : item,
              ),
            }
          },
          false,
          'cart/updateQuantity',
        ),

      setOrderType: (type) => set({ orderType: type }, false, 'cart/setOrderType'),
      setTableId: (tableId) => set({ tableId }, false, 'cart/setTableId'),
      clearCart: () => set({ items: [], tableId: null }, false, 'cart/clearCart'),

      getCartSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0,
        )
      },

      getCartTax: () => {
        const taxPercentSetting = useSettingsStore.getState().taxPercent
        return get().getCartSubtotal() * (taxPercentSetting / 100)
      },

      getCartTotal: () => {
        return get().getCartSubtotal() + get().getCartTax()
      },
    }),
    { name: 'CartStore' },
  ),
)
