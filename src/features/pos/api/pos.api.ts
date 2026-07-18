import { api } from '@/lib/axios'
import { RawProduct } from '@/features/api-raw.types'
import { Category, Product, CreateOrderPayload } from '../types/pos.types'

export function mapItemToProduct(item: RawProduct): Product {
  return {
    id: item.id,
    name: item.name,
    code: item.itemCode ?? item.code ?? '',
    price: typeof item.price === 'string' ? parseFloat(item.price) : Number(item.price),
    imageUrl: item.imageUrl ?? undefined,
    categoryId: item.categoryId,
    isAvailable: item.isAvailable,
    preparationTimeMinutes: 0,
    description: item.description ?? undefined,
  }
}

/**
 * Fetch all food categories for POS filtering.
 */
export async function getCategories(): Promise<Category[]> {
  const response = await api.get('/categories', { params: { limit: 100 } })
  return response.data.data
}

/**
 * Fetch menu products. Optional filter by categoryId.
 */
export async function getProducts(categoryId?: string): Promise<Product[]> {
  const response = await api.get('/products', { params: { categoryId, limit: 100 } })
  return response.data.data.map(mapItemToProduct)
}

/**
 * Create a new order at check out.
 */
export async function createOrder(payload: CreateOrderPayload): Promise<{ orderId: string }> {
  let parsedTableId: number | undefined = undefined
  if (payload.tableId) {
    const numericPart = payload.tableId.replace(/\D/g, '')
    if (numericPart) {
      parsedTableId = parseInt(numericPart, 10)
    }
  }

  const backendPayload = {
    orderType: payload.orderType,
    tableId: parsedTableId,
    items: payload.items.map((item) => ({
      menuItemId: item.productId,
      quantity: item.quantity,
    })),
  }
  const response = await api.post('/orders', backendPayload)
  return { orderId: response.data.data.id }
}
