/**
 * Global shared TypeScript types used across multiple features.
 * Feature-specific types live in features/[feature]/types/
 */

/** Standard API response envelope */
export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

/** Standard paginated API response */
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/** Generic select option (used for dropdowns, filters, etc.) */
export interface SelectOption<T = string> {
  label: string
  value: T
}

/** Generic key-value record */
export type Dictionary<T = unknown> = Record<string, T>
