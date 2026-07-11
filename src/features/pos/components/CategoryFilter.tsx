import { cn } from '@/utils/cn'
import { Category } from '../types/pos.types'

interface CategoryFilterProps {
  categories: Category[]
  selectedCategoryId: string | null
  onSelect: (categoryId: string | null) => void
  className?: string
}

/**
 * CategoryFilter — filters menu grid by category.
 * Horizontal overflow scrolling list of square tabs.
 * Active active item is inverted (black with white text).
 */
export function CategoryFilter({
  categories,
  selectedCategoryId,
  onSelect,
  className,
}: CategoryFilterProps) {
  return (
    <div
      className={cn(
        'flex overflow-x-auto border-b-[var(--border-width)] border-[#0d0d0d] bg-white scrollbar-none',
        className,
      )}
      role="tablist"
      aria-label="Menu categories"
    >
      {/* ALL option */}
      <button
        role="tab"
        aria-selected={selectedCategoryId === null}
        onClick={() => onSelect(null)}
        className={cn(
          'h-12 px-6 font-bold uppercase tracking-wider text-[var(--font-size-sm)]',
          'border-r-[var(--border-width)] border-[#0d0d0d]',
          'transition-colors duration-[var(--transition-fast)] cursor-pointer whitespace-nowrap',
          selectedCategoryId === null
            ? 'bg-[#0d0d0d] text-white'
            : 'bg-white text-[#0d0d0d] hover:bg-[#f5f5f5]',
        )}
      >
        ALL PRODUCTS
      </button>

      {/* Categories */}
      {categories.map((cat) => (
        <button
          key={cat.id}
          role="tab"
          aria-selected={selectedCategoryId === cat.id}
          onClick={() => onSelect(cat.id)}
          className={cn(
            'h-12 px-6 font-bold uppercase tracking-wider text-[var(--font-size-sm)]',
            'border-r-[var(--border-width)] border-[#0d0d0d]',
            'transition-colors duration-[var(--transition-fast)] cursor-pointer whitespace-nowrap',
            selectedCategoryId === cat.id
              ? 'bg-[#0d0d0d] text-white'
              : 'bg-white text-[#0d0d0d] hover:bg-[#f5f5f5]',
          )}
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}
