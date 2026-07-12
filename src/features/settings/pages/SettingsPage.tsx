import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getTables, createTable, deleteTable } from '@/features/tables/api/tables.api'
import { ConfirmationModal } from '@/components/ui/ConfirmationModal'
import { useSettingsStore } from '@/features/settings/store/settings.store'
import type { CurrencySymbol } from '@/features/settings/store/settings.store'

/**
 * SettingsPage — reached via SETTINGS tab in the TopBar.
 * Manages: table count (live API), currency, default tax %.
 * Every change applies instantly — no Save button anywhere.
 */

const CURRENCIES = [
  { symbol: '₹', label: '₹ INR' },
  { symbol: '$', label: '$ USD' },
  { symbol: '€', label: '€ EUR' },
]

export default function SettingsPage() {
  const queryClient = useQueryClient()

  // ── Persisted frontend settings ──────────────────────────
  const { currency, taxPercent, setCurrency, setTaxPercent } = useSettingsStore()
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  // ── Real tables from backend ─────────────────────────────
  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['tables'],
    queryFn: getTables,
  })

  // ── Add table: POST /tables with next sequential number ──
  const addMutation = useMutation({
    mutationFn: () => {
      const nextNumber =
        tables.length > 0
          ? Math.max(...tables.map((t) => t.number)) + 1
          : 1
      return createTable(nextNumber)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tables'] }),
  })

  // ── Remove table: DELETE /tables/:id ─────────────────────
  const removeMutation = useMutation({
    mutationFn: (id: string) => deleteTable(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tables'] }),
  })

  return (
    <div className="flex flex-col h-screen w-full bg-[#e2e2e2] pt-[64px] overflow-hidden">

      {/* ── Page header bar ────────────────────────────────── */}
      <section className="w-full flex items-center bg-white border-b-2 border-black px-4 py-2 shrink-0 select-none">
        <h2 className="font-black text-black text-lg uppercase tracking-wide pl-2">
          SETTINGS
        </h2>
      </section>

      {/* ── Scrollable content ─────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">

        {/* ══ TABLES ═════════════════════════════════════════ */}
        <div className="w-full bg-white border-2 border-black">
          <div className="px-4 py-2 border-b-2 border-black select-none flex items-center justify-between">
            <span className="font-black text-sm tracking-widest uppercase text-black">
              TABLES
            </span>
            {isLoading && (
              <span className="text-xs text-gray-400 uppercase tracking-widest">Loading…</span>
            )}
          </div>

          <div className="p-4 flex flex-wrap gap-2">
            {/* Existing table tiles from backend */}
            {tables
              .slice()
              .sort((a, b) => a.number - b.number)
              .map((table) => (
                <div
                  key={table.id}
                  className="relative w-[80px] h-[80px] border-2 border-black bg-white flex items-center justify-center flex-shrink-0"
                >
                  {/* Remove × — opens confirmation modal */}
                  <button
                    onClick={() => setPendingDeleteId(table.id)}
                    disabled={removeMutation.isPending}
                    className="absolute top-0 right-0 w-5 h-5 bg-[#FF3B00] text-white text-[11px] font-extrabold flex items-center justify-center hover:opacity-80 cursor-pointer border-none leading-none disabled:opacity-40"
                    title={`Remove T${table.number}`}
                  >
                    ×
                  </button>
                  <span className="font-extrabold text-sm uppercase tracking-wide text-black select-none">
                    T{table.number}
                  </span>
                </div>
              ))}

            {/* ADD TABLE tile */}
            <button
              onClick={() => addMutation.mutate()}
              disabled={addMutation.isPending}
              className="w-[80px] h-[80px] border-2 border-dashed border-black bg-white flex flex-col items-center justify-center gap-0.5 hover:bg-[#f5f5f5] cursor-pointer transition-none disabled:opacity-40"
            >
              <span className="text-2xl font-extrabold text-black leading-none">+</span>
              <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider">
                ADD TABLE
              </span>
            </button>
          </div>
        </div>

        {/* ══ CURRENCY ═══════════════════════════════════════ */}
        <div className="w-full bg-white border-2 border-black">
          <div className="px-4 py-2 border-b-2 border-black select-none">
            <span className="font-black text-sm tracking-widest uppercase text-black">
              CURRENCY
            </span>
          </div>
          <div className="p-4">
            <div className="flex">
              {CURRENCIES.map((c, idx) => (
                <button
                  key={c.symbol}
                  onClick={() => setCurrency(c.symbol as CurrencySymbol)}
                  className={[
                    'flex-1 h-12 font-extrabold text-sm tracking-widest uppercase transition-none cursor-pointer',
                    idx === 0
                      ? 'border-2 border-black'
                      : 'border-t-2 border-b-2 border-r-2 border-black',
                    currency === c.symbol
                      ? 'bg-[#FF3B00] text-white'
                      : 'bg-white text-black hover:bg-[#f5f5f5]',
                  ].join(' ')}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ══ TAX ════════════════════════════════════════════ */}
        <div className="w-full bg-white border-2 border-black">
          <div className="px-4 py-2 border-b-2 border-black select-none">
            <span className="font-black text-sm tracking-widest uppercase text-black">
              TAX
            </span>
          </div>
          <div className="p-6">
            <label className="font-extrabold text-xs tracking-widest uppercase text-black block mb-3 select-none">
              DEFAULT TAX PERCENTAGE
            </label>
            <div className="relative w-full max-w-xs">
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={taxPercent}
                onChange={(e) => setTaxPercent(parseFloat(e.target.value) || 0)}
                className="w-full border-2 border-black bg-white text-black font-extrabold text-3xl px-4 py-3 pr-14 tracking-tight outline-none focus:border-4 focus:border-black appearance-none"
                style={{ borderRadius: 0 }}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-extrabold text-3xl text-black pointer-events-none select-none">
                %
              </span>
            </div>
            <p className="mt-2 text-xs text-gray-400 font-normal">
              Applied automatically to all new bills
            </p>
          </div>
        </div>

        {/* ══ FOOTER ═════════════════════════════════════════ */}
        <div className="w-full py-4 flex items-center justify-center border-t border-black">
          <span className="text-xs text-gray-400 uppercase tracking-widest font-normal select-none">
            Changes save automatically
          </span>
        </div>

      </div>

      {/* ── Confirmation modal for table removal ─────────── */}
      <ConfirmationModal
        isOpen={!!pendingDeleteId}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) {
            removeMutation.mutate(pendingDeleteId, {
              onSuccess: () => setPendingDeleteId(null),
            })
          }
        }}
        title="REMOVE TABLE"
        message={`Are you sure you want to remove T${tables.find((t) => t.id === pendingDeleteId)?.number ?? ''}? This cannot be undone.`}
        confirmText="REMOVE"
        variant="danger"
        isPending={removeMutation.isPending}
      />

    </div>
  )
}
