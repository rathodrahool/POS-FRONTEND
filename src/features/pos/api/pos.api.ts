import { api } from '@/lib/axios'
import { Category, Product, CreateOrderPayload } from '../types/pos.types'
import { MOCK_PRODUCTS } from '../mocks/products.mock'

// Toggle this to test real API connectivity with axios
const USE_MOCKS = true

/**
 * Fetch all food categories for POS filtering.
 */
export async function getCategories(): Promise<Category[]> {
  // Query with limit=100 so that we get all categories for filtering in the POS dashboard
  const response = await api.get('/categories', { params: { limit: 100 } })
  // Unwrap data from the standard NestJS PaginatedResponse envelope
  return response.data.data
}

/**
 * Fetch menu products. Optional filter by categoryId.
 */
export async function getProducts(categoryId?: string): Promise<Product[]> {
  if (USE_MOCKS) {
    const list = categoryId
      ? MOCK_PRODUCTS.filter((p) => p.categoryId === categoryId)
      : MOCK_PRODUCTS
    return Promise.resolve(list)
  }
  const response = await api.get('/products', { params: { categoryId } })
  return response.data
}

/**
 * Create a new order at check out.
 */
export async function createOrder(payload: CreateOrderPayload): Promise<{ orderId: string }> {
  if (USE_MOCKS) {
    console.log('API call simulation [createOrder] with payload:', payload)
    return Promise.resolve({ orderId: `order-${Math.floor(Math.random() * 100000)}` })
  }
  const response = await api.post('/orders', payload)
  return response.data
}
