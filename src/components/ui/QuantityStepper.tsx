import { cn } from '@/utils/cn'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  className?: string
}

/**
 * QuantityStepper — [−] [n] [+] control.
 * Three square boxes joined: minus, value display, plus.
 * Industrial style: 2px borders, sharp corners, inverted button colors.
 */
export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  className,
}: QuantityStepperProps) {
  const handleDecrement = () => { if (value > min) onChange(value - 1) }
  const handleIncrement = () => { if (value < max) onChange(value + 1) }

  return (
    <div
      className={cn(
        'inline-flex border-[var(--border-width)] border-[#0d0d0d]',
        className,
      )}
      role="group"
      aria-label="Quantity selector"
    >
      {/* Decrement */}
      <button
        onClick={handleDecrement}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={cn(
          'flex h-9 w-9 items-center justify-center',
          'bg-[#0d0d0d] text-white text-[var(--font-size-lg)] font-bold',
          'border-r-[var(--border-width)] border-[#0d0d0d]',
          'transition-colors duration-[var(--transition-fast)] cursor-pointer',
          'hover:bg-[#2a2a2a] disabled:opacity-40 disabled:cursor-not-allowed',
        )}
      >
        −
      </button>

      {/* Value display */}
      <span
        className="flex h-9 min-w-[2.5rem] items-center justify-center bg-white px-2
                   text-[var(--font-size-base)] font-bold text-[#0d0d0d] tabular-nums"
        aria-live="polite"
        aria-atomic="true"
      >
        {value}
      </span>

      {/* Increment */}
      <button
        onClick={handleIncrement}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={cn(
          'flex h-9 w-9 items-center justify-center',
          'bg-[#0d0d0d] text-white text-[var(--font-size-lg)] font-bold',
          'border-l-[var(--border-width)] border-[#0d0d0d]',
          'transition-colors duration-[var(--transition-fast)] cursor-pointer',
          'hover:bg-[#2a2a2a] disabled:opacity-40 disabled:cursor-not-allowed',
        )}
      >
        +
      </button>
    </div>
  )
}
