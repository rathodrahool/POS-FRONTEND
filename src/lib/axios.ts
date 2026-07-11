import axios from 'axios'
import { toast } from '@/hooks/useToast'

/**
 * Pre-configured Axios instance.
 * All API calls must use this instance — never call axios directly in components or hooks.
 *
 * Base URL is read from VITE_API_BASE_URL env variable.
 * Set it in .env.local:  VITE_API_BASE_URL=http://localhost:3000/api
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

/** Request interceptor — attach auth token if present */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/** Response interceptor — success toast on mutations & normalize error messages */
api.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toUpperCase()
    if (method && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      const data = response.data
      const message = typeof data === 'object' && data !== null && 'message' in data ? (data as { message?: unknown }).message : undefined
      if (typeof message === 'string' && message.trim() !== '') {
        toast.success(message)
      }
    }
    return response
  },
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data as Record<string, unknown> | undefined
      let message = 'An unexpected error occurred'
      
      if (responseData) {
        if (Array.isArray(responseData.message)) {
          message = responseData.message.join('. ')
        } else if (typeof responseData.message === 'string') {
          message = responseData.message
        } else if (typeof responseData.error === 'string') {
          message = responseData.error
        }
      } else if (error.message) {
        message = error.message
      }
      
      toast.error(message)
      return Promise.reject(new Error(message))
    }
    return Promise.reject(error)
  },
)

