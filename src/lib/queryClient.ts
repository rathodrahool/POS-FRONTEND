import { QueryClient } from '@tanstack/react-query'

/**
 * Global TanStack Query client.
 * Import this in your QueryClientProvider at the app root.
 *
 * Default config follows the SKILL.md standards:
 * - staleTime: 5 min (server data is not immediately re-fetched on mount)
 * - retry: 2 attempts for failed queries
 * - refetchOnWindowFocus: true (good for POS — always fresh data when tab is active)
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 2,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 0,
    },
  },
})
