import { api } from '@/lib/axios'
import { RawOrder } from '@/features/api-raw.types'
import { DailySummary, Transaction } from '../types/reports.types'

interface RawDailySummary {
  totalRevenue?: string | number
  totalSales?: string | number
  totalOrders?: number
  averageOrderValue?: string | number
  revenueByPaymentMethod?: Record<string, any>
  salesByPaymentMethod?: Record<string, any>
}

/**
 * Map a raw backend SalesSummaryEntity → frontend DailySummary.
 */
function mapSummary(raw: RawDailySummary): DailySummary {
  return {
    totalSales: Number(raw.totalRevenue ?? raw.totalSales ?? 0),
    totalOrders: Number(raw.totalOrders ?? 0),
    averageOrderValue: Number(raw.averageOrderValue ?? 0),
    salesByPaymentMethod: raw.revenueByPaymentMethod ?? raw.salesByPaymentMethod ?? {},
  }
}

/**
 * Map a raw backend PAID Order entity → frontend Transaction.
 */
function mapOrderToTransaction(order: RawOrder): Transaction {
  return {
    id: order.id,
    orderNumber: order.orderNumber ? order.orderNumber.toString() : order.id.slice(0, 8).toUpperCase(),
    total:
      typeof order.total === 'string' ? parseFloat(order.total) : Number(order.total ?? 0),
    paymentMethod: order.paymentMethod ?? 'CASH',
    paidAt: order.closedAt ?? order.updatedAt ?? new Date().toISOString(),
    customerName: order.customerName ?? 'Walk-in',
    items: (order.items ?? []).map((item) => ({
      id: item.id,
      productId: item.menuItemId,
      name: item.itemNameSnapshot || 'Item',
      quantity: Number(item.quantity),
      unitPrice:
        typeof item.priceSnapshot === 'string'
          ? parseFloat(item.priceSnapshot)
          : Number(item.priceSnapshot ?? 0),
      totalPrice:
        (typeof item.priceSnapshot === 'string'
          ? parseFloat(item.priceSnapshot)
          : Number(item.priceSnapshot ?? 0)) * Number(item.quantity),
    })),
  }
}

/**
 * Fetch overall sales summary.
 * GET /reports/sales
 */
export async function getDailySummary(filters?: { dateFrom?: string; dateTo?: string }): Promise<DailySummary> {
  const { data } = await api.get('/reports/sales', {
    params: filters,
  })
  return mapSummary(data.data ?? data)
}

/**
 * Fetch all PAID orders as transaction history.
 * GET /orders?status=PAID&limit=100
 * (No dedicated /reports/transactions endpoint — orders table is the source of truth.)
 */
export async function getTransactions(filters?: { dateFrom?: string; dateTo?: string }): Promise<Transaction[]> {
  const { data } = await api.get('/orders', {
    params: { status: 'PAID', limit: 100, ...filters },
  })
  const orders: any[] = data.data ?? []
  return orders.map(mapOrderToTransaction)
}
