import { api } from '@/lib/axios'
import { Table, OrderPreview } from '../types/table.types'

/**
 * Map raw backend RestTable record to the frontend Table model.
 */
export function mapTableToFrontend(table: any): Table {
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
export function mapOrderToPreview(order: any): OrderPreview {
  return {
    orderId: order.id,
    tableId: order.tableId ? order.tableId.toString() : '',
    tableName: order.tableId ? `TABLE ${order.tableId}` : 'WALK-IN',
    subtotal: typeof order.subtotal === 'string' ? parseFloat(order.subtotal) : Number(order.subtotal),
    tax: typeof order.taxAmount === 'string' ? parseFloat(order.taxAmount) : Number(order.taxAmount),
    total: typeof order.total === 'string' ? parseFloat(order.total) : Number(order.total),
    items: (order.items || []).map((item: any) => ({
      id: item.id,
      productId: item.menuItemId,
      name: item.itemNameSnapshot,
      quantity: Number(item.quantity),
      unitPrice: typeof item.priceSnapshot === 'string' ? parseFloat(item.priceSnapshot) : Number(item.priceSnapshot),
      totalPrice: (typeof item.priceSnapshot === 'string' ? parseFloat(item.priceSnapshot) : Number(item.priceSnapshot)) * Number(item.quantity)
    }))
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

