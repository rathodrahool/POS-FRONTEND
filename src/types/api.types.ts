/**
 * Global API-related TypeScript types.
 * Used across multiple features for consistent API contracts.
 */

/** Standard API response envelope */
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

/** Standard paginated API response */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** API error shape from the backend */
export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}
