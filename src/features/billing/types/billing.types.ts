import { OrderType, PaymentMethod, OrderLineItem } from '@/types/common.types'

export interface Bill {
  id: string
  orderNumber: string
  orderType: OrderType
  tableNumber?: number
  items: OrderLineItem[]
  subtotal: number
  tax: number
  total: number
  isPaid: boolean
  paidAt?: string
  paymentMethod?: PaymentMethod
  customerName?: string
  taxPercent: number
}

export interface PayBillPayload {
  paymentMethod: PaymentMethod
  amountPaid: number
  customerName?: string
}
