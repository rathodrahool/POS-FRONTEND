import { useTableStore } from '../store/table.store'

/**
 * Hook to access and manipulate active selected table details.
 */
export function useTables() {
  const selectedTableId = useTableStore((s) => s.selectedTableId)
  const setSelectedTableId = useTableStore((s) => s.setSelectedTableId)

  return {
    selectedTableId,
    setSelectedTableId,
  }
}
