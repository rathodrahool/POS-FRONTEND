import { OrderType } from '@/types/common.types'

/** POS Category shape */
export interface Category {
  id: string
  name: string
  code: string
}

/** POS Product shape */
export interface Product {
  id: string
  name: string
  code: string
  price: number
  imageUrl?: string
  categoryId: string
  isAvailable: boolean
  preparationTimeMinutes: number
  description?: string
}

/** Active POS cart item */
export interface CartItem {
  product: Product
  quantity: number
}

/** Draft order payload created at checkout */
export interface CreateOrderPayload {
  orderType: OrderType
  tableId?: string
  items: Array<{
    productId: string
    quantity: number
  }>
}
