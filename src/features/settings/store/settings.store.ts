import { create } from 'zustand'
import { persist, devtools } from 'zustand/middleware'

/**
 * SettingsStore — frontend-managed config.
 * Persisted to localStorage under 'pos-settings'.
 * Currency and tax will move to backend config API in a future sprint.
 */

export type CurrencySymbol = '₹' | '$' | '€'

interface SettingsStore {
  currency: CurrencySymbol
  taxPercent: number           // e.g. 0 = 0%, 5 = 5%

  setCurrency:   (currency: CurrencySymbol) => void
  setTaxPercent: (tax: number) => void
}

export const useSettingsStore = create<SettingsStore>()(
  devtools(
    persist(
      (set) => ({
        currency:   '₹',   // default: Indian Rupee
        taxPercent: 0,      // default: 0% — manager sets explicitly

        setCurrency:   (currency)   => set({ currency },   false, 'settings/setCurrency'),
        setTaxPercent: (taxPercent) => set({ taxPercent }, false, 'settings/setTaxPercent'),
      }),
      { name: 'pos-settings' },   // localStorage key
    ),
    { name: 'SettingsStore' },
  ),
)
