import { type ReactNode } from 'react'

// TODO: Wrap with QueryClientProvider (TanStack Query) and Router once installed
// import { QueryClientProvider } from '@tanstack/react-query'
// import { queryClient } from '@/lib/queryClient'

interface AppProvidersProps {
  children: ReactNode
}

/**
 * Root providers wrapper — add all global providers here.
 * Order matters: outer providers are available to inner providers.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    // <QueryClientProvider client={queryClient}>
    <>
      {children}
    </>
    // </QueryClientProvider>
  )
}
