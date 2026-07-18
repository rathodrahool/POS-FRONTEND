import { PaymentMethod, OrderLineItem } from '@/types/common.types'

export interface DailySummary {
  totalSales: number
  totalOrders: number
  averageOrderValue: number
  salesByPaymentMethod: Record<PaymentMethod, number>
}

export interface Transaction {
  id: string
  orderNumber: string
  total: number
  paymentMethod: PaymentMethod
  paidAt: string
  customerName: string
  // Real item snapshots from the backend order
  items: OrderLineItem[]
}
