import { cn } from '@/utils/cn'
import { PaymentMethod } from '@/types/common.types'

interface PaymentMethodOption {
  value: PaymentMethod
  label: string
  icon: string
}

const PAYMENT_METHODS: PaymentMethodOption[] = [
  { value: 'CASH', label: 'CASH', icon: '💵' },
  { value: 'CARD', label: 'CARD', icon: '💳' },
  { value: 'UPI',  label: 'UPI',  icon: '📱' },
]

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod
  onChange: (method: PaymentMethod) => void
  disabled?: boolean
  className?: string
}

/**
 * PaymentMethodSelector — square selector options for checkout payment methods (Cash, Card, UPI).
 * Matches styling conventions of sharp corners, heavy dark elements.
 */
export function PaymentMethodSelector({
  selectedMethod,
  onChange,
  disabled = false,
  className,
}: PaymentMethodSelectorProps) {
  return (
    <div
      className={cn('grid grid-cols-3 gap-[var(--spacing-sm)]', className)}
      role="radiogroup"
      aria-label="Payment methods selection"
    >
      {PAYMENT_METHODS.map((method) => {
        const isSelected = selectedMethod === method.value
        return (
          <button
            key={method.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => onChange(method.value)}
            className={cn(
              'h-20 flex flex-col items-center justify-center gap-2 border-[var(--border-width)] cursor-pointer select-none',
              'transition-all duration-[var(--transition-fast)] uppercase font-bold text-xs',
              disabled && 'opacity-40 cursor-not-allowed',
              isSelected
                ? 'bg-[#0d0d0d] text-white border-black'
                : 'bg-white text-black border-black hover:bg-[#f5f5f5]',
            )}
          >
            <span className="text-xl" aria-hidden="true">
              {method.icon}
            </span>
            <span>{method.label}</span>
          </button>
        )
      })}
    </div>
  )
}
