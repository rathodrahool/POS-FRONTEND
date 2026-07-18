import { api } from '@/lib/axios'
import { RawOrder } from '@/features/api-raw.types'
import { Bill, PayBillPayload } from '../types/billing.types'
import { useSettingsStore } from '@/features/settings/store/settings.store'

/**
 * Map a raw backend Order entity → frontend Bill model.
 * The backend uses GET /orders/:id which returns the full order with items.
 */
function mapOrderToBill(order: RawOrder): Bill {
  return {
    id: order.id,
    orderNumber: order.orderNumber ? order.orderNumber.toString() : order.id.slice(0, 8).toUpperCase(),
    orderType: order.orderType ?? 'DINE_IN',
    tableNumber: order.tableId ?? undefined,
    subtotal:
      typeof order.subtotal === 'string'
        ? parseFloat(order.subtotal)
        : Number(order.subtotal ?? 0),
    tax:
      typeof order.taxAmount === 'string'
        ? parseFloat(order.taxAmount)
        : Number(order.taxAmount ?? 0),
    total:
      typeof order.total === 'string'
        ? parseFloat(order.total)
        : Number(order.total ?? 0),
    isPaid: order.status === 'PAID',
    paidAt: order.closedAt ?? undefined,
    paymentMethod: order.paymentMethod ?? undefined,
    customerName: order.customerName ?? undefined,
    taxPercent:
      typeof order.taxPercent === 'string'
        ? parseFloat(order.taxPercent)
        : Number(order.taxPercent ?? 0),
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
 * Fetch bill details by order ID.
 * Uses GET /orders/:id — the order contains all item snapshots and totals.
 * If the order status is ACTIVE (not yet billed), POST /orders/:id/bill first
 * to let the backend calculate subtotal/tax/total, then re-fetch.
 */
export async function getBillByOrderId(orderId: string): Promise<Bill> {
  const { data: orderRes } = await api.get(`/orders/${orderId}`)
  const order = orderRes.data

  // If the order is still ACTIVE, generate a bill first so we get real totals
  if (order.status === 'ACTIVE') {
    const taxPercent = useSettingsStore.getState().taxPercent
    await api.post(`/orders/${orderId}/bill`, {
      taxPercent: taxPercent,
    })
    const { data: billedRes } = await api.get(`/orders/${orderId}`)
    return mapOrderToBill(billedRes.data)
  }

  return mapOrderToBill(order)
}

/**
 * Record payment for an order.
 * POST /orders/:id/pay  { paymentMethod }
 */
export async function payBill(orderId: string, payload: PayBillPayload): Promise<Bill> {
  await api.post(`/orders/${orderId}/pay`, {
    paymentMethod: payload.paymentMethod,
  })
  // Re-fetch the updated order to return the final Bill state
  const { data: res } = await api.get(`/orders/${orderId}`)
  return mapOrderToBill(res.data)
}
