import { api } from '@/lib/axios'
import { RawTable, RawOrder } from '@/features/api-raw.types'
import { Table, OrderPreview } from '../types/table.types'
import { useSettingsStore } from '@/features/settings/store/settings.store'

/**
 * Map raw backend RestTable record to the frontend Table model.
 */
export function mapTableToFrontend(table: RawTable): Table {
  return {
    id: table.id.toString(),
    number: table.tableNumber,
    capacity: 4, // Default layout capacity per standard table tile
    status: table.status || 'FREE',
    currentOrderId: table.currentOrderId || null,
    currentOrderTotal: table.currentOrderTotal !== null && table.currentOrderTotal !== undefined
      ? Number(table.currentOrderTotal)
      : undefined,
  }
}

/**
 * Map raw backend OrderEntity to frontend OrderPreview representation.
 */
export function mapOrderToPreview(order: RawOrder): OrderPreview {
  const items = (order.items || []).map((item) => ({
    id: item.id,
    productId: item.menuItemId,
    name: item.itemNameSnapshot,
    quantity: Number(item.quantity),
    unitPrice: typeof item.priceSnapshot === 'string' ? parseFloat(item.priceSnapshot) : Number(item.priceSnapshot),
    totalPrice: (typeof item.priceSnapshot === 'string' ? parseFloat(item.priceSnapshot) : Number(item.priceSnapshot)) * Number(item.quantity)
  }))

  const subtotalVal = items.reduce((sum, item) => sum + item.totalPrice, 0)
  const isBilledOrPaid = order.status === 'BILLED' || order.status === 'PAID'

  const subtotal = isBilledOrPaid
    ? (typeof order.subtotal === 'string' ? parseFloat(order.subtotal) : Number(order.subtotal))
    : subtotalVal

  const taxPercent = isBilledOrPaid
    ? (typeof order.taxPercent === 'string' ? parseFloat(order.taxPercent) : Number(order.taxPercent ?? 0))
    : useSettingsStore.getState().taxPercent

  const tax = isBilledOrPaid
    ? (typeof order.taxAmount === 'string' ? parseFloat(order.taxAmount) : Number(order.taxAmount))
    : subtotal * (taxPercent / 100)

  const total = isBilledOrPaid
    ? (typeof order.total === 'string' ? parseFloat(order.total) : Number(order.total))
    : subtotal + tax

  return {
    orderId: order.id,
    tableId: order.tableId ? order.tableId.toString() : '',
    tableName: order.tableId ? `TABLE ${order.tableId}` : 'WALK-IN',
    subtotal,
    tax,
    total,
    taxPercent,
    items
  }
}

/**
 * Fetch all dining tables from NestJS API.
 */
export async function getTables(): Promise<Table[]> {
  const response = await api.get('/tables', { params: { limit: 100 } })
  return (response.data.data || []).map(mapTableToFrontend)
}

/**
 * Fetch table status by ID.
 */
export async function getTableById(id: string): Promise<Table> {
  const response = await api.get(`/tables/${id}`)
  return mapTableToFrontend(response.data.data)
}

/**
 * Fetch preview of the active order assigned to a table.
 */
export async function getTableOrderPreview(orderId: string): Promise<OrderPreview> {
  const response = await api.get(`/orders/${orderId}`)
  return mapOrderToPreview(response.data.data)
}

/**
 * Update general status of a table.
 */
export async function updateTableStatus(
  id: string,
  status: 'FREE' | 'OCCUPIED' | 'RESERVED',
  currentOrderId: string | null = null,
): Promise<Table> {
  const response = await api.patch(`/tables/${id}`, { status, currentOrderId })
  return mapTableToFrontend(response.data.data)
}

/**
 * Create a new table with the next sequential tableNumber.
 */
export async function createTable(tableNumber: number): Promise<Table> {
  const response = await api.post('/tables', { tableNumber })
  return mapTableToFrontend(response.data.data)
}

/**
 * Soft-delete a table by its internal ID.
 */
export async function deleteTable(id: string): Promise<void> {
  await api.delete(`/tables/${id}`)
}

