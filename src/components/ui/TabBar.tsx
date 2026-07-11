import { cn } from '@/utils/cn'

interface TabItem {
  label: string
  value: string
}

interface TabBarProps {
  tabs: TabItem[]
  activeTab: string
  onChange: (value: string) => void
  className?: string
}

/**
 * TabBar — square-edged tab selector.
 * Active tab: black background + white text.
 * Inactive tab: white background + black border + black text.
 */
export function TabBar({ tabs, activeTab, onChange, className }: TabBarProps) {
  return (
    <div
      className={cn('flex border-[var(--border-width)] border-[#0d0d0d]', className)}
      role="tablist"
    >
      {tabs.map((tab, idx) => (
        <button
          key={tab.value}
          role="tab"
          aria-selected={activeTab === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            'flex-1 h-10 text-[var(--font-size-sm)] font-bold uppercase tracking-wider',
            'transition-colors duration-[var(--transition-fast)] cursor-pointer',
            // Divider between tabs (except first)
            idx > 0 && 'border-l-[var(--border-width)] border-[#0d0d0d]',
            activeTab === tab.value
              ? 'bg-[#0d0d0d] text-white'
              : 'bg-white text-[#0d0d0d] hover:bg-[#f0f0f0]',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
