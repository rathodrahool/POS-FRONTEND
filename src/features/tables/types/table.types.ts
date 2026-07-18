import { TableStatus, OrderLineItem } from '@/types/common.types'

/** Table model */
export interface Table {
  id: string
  number: number
  capacity: number
  status: TableStatus
  currentOrderId: string | null
  currentOrderTotal?: number
}

/** Detail order preview overlay when table is checked */
export interface OrderPreview {
  orderId: string
  tableId: string
  tableName: string
  subtotal: number
  tax: number
  total: number
  taxPercent: number
  items: OrderLineItem[]
}
