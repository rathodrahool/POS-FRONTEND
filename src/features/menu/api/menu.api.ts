import { api } from '@/lib/axios'
import { Category, Product } from '@/features/pos/types/pos.types'
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '@/features/pos/mocks/products.mock'

const USE_MOCKS = true

// Re-export Category and Product shapes from POS features as they are shared models
export type { Category, Product }

/**
 * Fetch all categories in POS management.
 */
export async function getCategories(): Promise<Category[]> {
  if (USE_MOCKS) {
    return Promise.resolve(MOCK_CATEGORIES)
  }
  const response = await api.get('/categories')
  return response.data
}

/**
 * Fetch products list.
 */
export async function getProducts(): Promise<Product[]> {
  if (USE_MOCKS) {
    return Promise.resolve(MOCK_PRODUCTS)
  }
  const response = await api.get('/products')
  return response.data
}

/**
 * Create a new product.
 */
export async function createProduct(payload: Omit<Product, 'id'>): Promise<Product> {
  const newProduct: Product = {
    id: `prod-${Math.floor(Math.random() * 100000)}`,
    ...payload,
  }
  if (USE_MOCKS) {
    MOCK_PRODUCTS.push(newProduct)
    return Promise.resolve(newProduct)
  }
  const response = await api.post('/products', payload)
  return response.data
}

/**
 * Update an existing product.
 */
export async function updateProduct(id: string, payload: Partial<Product>): Promise<Product> {
  if (USE_MOCKS) {
    const idx = MOCK_PRODUCTS.findIndex((p) => p.id === id)
    if (idx === -1) throw new Error('Product not found')
    const updated = { ...MOCK_PRODUCTS[idx], ...payload }
    MOCK_PRODUCTS[idx] = updated
    return Promise.resolve(updated)
  }
  const response = await api.put(`/products/${id}`, payload)
  return response.data
}

/**
 * Delete a product from inventory.
 */
export async function deleteProduct(id: string): Promise<{ success: boolean }> {
  if (USE_MOCKS) {
    const idx = MOCK_PRODUCTS.findIndex((p) => p.id === id)
    if (idx !== -1) {
      MOCK_PRODUCTS.splice(idx, 1)
    }
    return Promise.resolve({ success: true })
  }
  const response = await api.delete(`/products/${id}`)
  return response.data
}

/**
 * Add a new Menu Category.
 */
export async function createCategory(payload: Omit<Category, 'id'>): Promise<Category> {
  const newCat: Category = {
    id: `cat-${Math.floor(Math.random() * 100000)}`,
    ...payload,
  }
  if (USE_MOCKS) {
    MOCK_CATEGORIES.push(newCat)
    return Promise.resolve(newCat)
  }
  const response = await api.post('/categories', payload)
  return response.data
}

/**
 * Delete a Menu Category.
 */
export async function deleteCategory(id: string): Promise<{ success: boolean }> {
  if (USE_MOCKS) {
    const idx = MOCK_CATEGORIES.findIndex((c) => c.id === id)
    if (idx !== -1) {
      MOCK_CATEGORIES.splice(idx, 1)
    }
    return Promise.resolve({ success: true })
  }
  const response = await api.delete(`/categories/${id}`)
  return response.data
}
