import { devtools } from 'zustand/middleware';

/**
 * Re-export devtools middleware for Zustand stores.
 * All Zustand stores in this project should wrap their store
 * in this helper to enable Redux DevTools integration.
 *
 * Usage:
 *   export const useMyStore = create<MyStore>()(
 *     withDevtools((set) => ({ ... }), { name: 'MyStore' })
 *   );
 */
export { devtools as withDevtools };
