import { create } from 'zustand'
import { withDevtools } from '@/lib/zustand'

interface TableStore {
  selectedTableId: string | null
  setSelectedTableId: (id: string | null) => void
}

export const useTableStore = create<TableStore>()(
  withDevtools(
    (set) => ({
      selectedTableId: null,
      setSelectedTableId: (id) => set({ selectedTableId: id }, false, 'tables/setSelectedTableId'),
    }),
    { name: 'TableStore' },
  ),
)
