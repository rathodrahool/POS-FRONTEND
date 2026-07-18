import { api } from '@/lib/axios'
import { RawProduct } from '@/features/api-raw.types'
import { Category, Product } from '@/features/pos/types/pos.types'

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
 * Fetch all categories in POS management.
 */
export async function getCategories(): Promise<Category[]> {
  const response = await api.get('/categories', { params: { limit: 100 } })
  return response.data.data
}

/**
 * Fetch products list.
 */
export async function getProducts(): Promise<Product[]> {
  const response = await api.get('/products', { params: { limit: 100 } })
  return response.data.data.map(mapItemToProduct)
}

/**
 * Create a new product.
 */
export async function createProduct(payload: Omit<Product, 'id'>): Promise<Product> {
  const response = await api.post('/products', {
    itemCode: payload.code,
    name: payload.name,
    description: payload.description,
    price: payload.price,
    imageUrl: payload.imageUrl,
    isAvailable: payload.isAvailable,
    categoryId: payload.categoryId,
  })
  return mapItemToProduct(response.data.data)
}

/**
 * Update an existing product.
 */
export async function updateProduct(id: string, payload: Partial<Product>): Promise<Product> {
  const response = await api.patch(`/products/${id}`, {
    ...(payload.code !== undefined && { itemCode: payload.code }),
    ...(payload.name !== undefined && { name: payload.name }),
    ...(payload.description !== undefined && { description: payload.description }),
    ...(payload.price !== undefined && { price: payload.price }),
    ...(payload.imageUrl !== undefined && { imageUrl: payload.imageUrl }),
    ...(payload.isAvailable !== undefined && { isAvailable: payload.isAvailable }),
    ...(payload.categoryId !== undefined && { categoryId: payload.categoryId }),
  })
  return mapItemToProduct(response.data.data)
}

/**
 * Delete a product from inventory.
 */
export async function deleteProduct(id: string): Promise<{ success: boolean }> {
  await api.delete(`/products/${id}`)
  return { success: true }
}

/**
 * Add a new Menu Category.
 */
export async function createCategory(payload: Omit<Category, 'id'>): Promise<Category> {
  const response = await api.post('/categories', {
    name: payload.name,
  })
  return response.data.data
}

/**
 * Delete a Menu Category.
 */
export async function deleteCategory(id: string): Promise<{ success: boolean }> {
  await api.delete(`/categories/${id}`)
  return { success: true }
}
