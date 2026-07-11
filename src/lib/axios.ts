import axios from 'axios'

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

/** Response interceptor — normalize error messages */
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const message =
        (error.response?.data as { message?: string })?.message ??
        error.message ??
        'An unexpected error occurred'
      return Promise.reject(new Error(message))
    }
    return Promise.reject(error)
  },
)
