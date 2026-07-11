import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'
import { Product } from '@/features/pos/types/pos.types'
import { formatPrice } from '@/utils/formatPrice'

interface MenuItemCardProps {
  product: Product
  categoryName?: string
  onToggleStatus: (id: string, currentlyAvailable: boolean) => void
  disabled?: boolean
  className?: string
}

/**
 * MenuItemCard — represents single menu product item in the inventory dashboard list.
 * Match h2.html specifications with brutalist checkbox slider toggling.
 */
export function MenuItemCard({
  product,
  categoryName,
  onToggleStatus,
  disabled = false,
  className,
}: MenuItemCardProps) {
  const isAvailable = product.isAvailable

  return (
    <div
      className={cn(
        'group flex flex-col justify-between p-4 bg-white border-2 border-black h-40 transition-none relative',
        !isAvailable && 'bg-gray-100 opacity-60',
        className
      )}
    >
      <div className="flex justify-between items-start w-full gap-2">
        <Link to={`/menu/items/${product.id}`} className="flex-1 flex flex-col items-start text-left outline-none">
          <span className="font-mono text-xs font-bold text-gray-500 uppercase leading-none">
            {product.code || 'ITEM'}
          </span>
          <h3 className="font-black text-lg text-black uppercase mt-1 leading-tight group-hover:underline">
            {product.name}
          </h3>
          <span className="font-bold text-[10px] text-gray-400 mt-2 uppercase tracking-wider block">
            {categoryName || 'MENU'}
          </span>
        </Link>

        {/* Brutalist Slide Checkbox Switch */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onToggleStatus(product.id, isAvailable)
          }}
          disabled={disabled}
          className="relative inline-flex items-center w-8 h-4 border-2 border-black cursor-pointer select-none transition-none outline-none shrink-0"
          style={{ backgroundColor: isAvailable ? '#FF3B00' : '#e5e5e5' }}
          aria-label={`Toggle availability for ${product.name}`}
        >
          <span
            className={cn(
              'absolute top-[-2px] bottom-[-2px] w-[14.5px] bg-black transition-all duration-100',
              isAvailable ? 'left-[14px]' : 'left-[-2px]'
            )}
          />
        </button>
      </div>

      <div className="font-black text-2xl text-black text-right mt-auto">
        {formatPrice(product.price)}
      </div>
    </div>
  )
}
