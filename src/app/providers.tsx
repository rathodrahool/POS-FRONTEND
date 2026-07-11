import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { queryClient } from '@/lib/queryClient'
import { ToastContainer } from '@/components/ui/Toast'

interface AppProvidersProps {
  children: ReactNode
}

/**
 * Root providers wrapper — add all global providers here.
 * Order matters: outer providers are available to inner providers.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ToastContainer />
    </QueryClientProvider>
  )
}


