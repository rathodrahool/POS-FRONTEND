import { api } from '@/lib/axios'
import { Table, OrderPreview } from '../types/table.types'
import { MOCK_TABLES, MOCK_ORDER_PREVIEWS } from '../mocks/tables.mock'

const USE_MOCKS = true

/**
 * Fetch all dining tables.
 */
export async function getTables(): Promise<Table[]> {
  if (USE_MOCKS) {
    return Promise.resolve(MOCK_TABLES)
  }
  const response = await api.get('/tables')
  return response.data
}

/**
 * Fetch table status by ID.
 */
export async function getTableById(id: string): Promise<Table> {
  if (USE_MOCKS) {
    const table = MOCK_TABLES.find((t) => t.id === id)
    if (!table) throw new Error('Table not found')
    return Promise.resolve(table)
  }
  const response = await api.get(`/tables/${id}`)
  return response.data
}

/**
 * Fetch preview of the active order assigned to a table.
 */
export async function getTableOrderPreview(orderId: string): Promise<OrderPreview> {
  if (USE_MOCKS) {
    const preview = MOCK_ORDER_PREVIEWS[orderId]
    if (!preview) throw new Error('Order preview not found')
    return Promise.resolve(preview)
  }
  const response = await api.get(`/orders/${orderId}/preview`)
  return response.data
}

/**
 * Update general status of a table (e.g. mark FREE/RESERVED).
 */
export async function updateTableStatus(
  id: string,
  status: 'FREE' | 'OCCUPIED' | 'RESERVED',
  currentOrderId: string | null = null,
): Promise<Table> {
  if (USE_MOCKS) {
    const table = MOCK_TABLES.find((t) => t.id === id)
    if (!table) throw new Error('Table not found')
    table.status = status
    table.currentOrderId = currentOrderId
    return Promise.resolve(table)
  }
  const response = await api.patch(`/tables/${id}`, { status, currentOrderId })
  return response.data
}
