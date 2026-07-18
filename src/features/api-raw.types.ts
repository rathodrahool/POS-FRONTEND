import { OrderType, OrderStatus, PaymentMethod } from '@/types/common.types'

export interface RawOrderItem {
  id: string
  quantity: number
  itemNameSnapshot: string
  priceSnapshot: string | number
  variationNotes: string | null
  orderId: string
  menuItemId: string
  createdAt: string
  updatedAt: string
  createdById: string | null
  updatedById: string | null
}

export interface RawOrder {
  id: string
  orderNumber: number
  orderType: OrderType
  status: OrderStatus
  tableId: number | null
  customerName: string | null
  customerAddress: string | null
  notes: string | null
  subtotal: string | number
  taxPercent: string | number
  taxAmount: string | number
  discountCode: string | null
  discountAmount: string | number
  total: string | number
  paymentMethod: PaymentMethod | null
  paidAt: string | null
  sentToKitchenAt: string | null
  billedAt: string | null
  closedAt: string | null
  createdAt: string
  updatedAt: string
  createdById: string | null
  updatedById: string | null
  voidedById: string | null
  items?: RawOrderItem[]
}

export interface RawTable {
  id: number
  tableNumber: number
  status?: 'FREE' | 'OCCUPIED' | 'RESERVED'
  currentOrderId?: string | null
  currentOrderTotal?: number | string | null
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  createdById: string | null
  updatedById: string | null
  deletedById: string | null
  orders?: RawOrder[]
}

export interface RawProduct {
  id: string
  itemCode?: string
  code?: string
  name: string
  price: string | number
  imageUrl?: string | null
  categoryId: string
  isAvailable: boolean
  description?: string | null
}

export interface RawCategory {
  id: string
  name: string
  sortOrder: number
}
