import { cn } from '@/utils/cn'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  children: React.ReactNode
}

const variantClasses: Record<ButtonVariant, string> = {
  // Primary CTA — orange-red (Send to Kitchen, Pay)
  danger:
    'bg-[#ff3b00] text-white border-[#ff3b00] hover:bg-[#e03000] active:bg-[#cc2b00]',
  // Standard black action
  primary:
    'bg-[#0d0d0d] text-white border-[#0d0d0d] hover:bg-[#2a2a2a] active:bg-[#444]',
  // Outlined / secondary
  secondary:
    'bg-white text-[#0d0d0d] border-[#0d0d0d] hover:bg-[#0d0d0d] hover:text-white active:bg-[#2a2a2a] active:text-white',
  // No fill — text only with border
  ghost:
    'bg-transparent text-[#0d0d0d] border-transparent hover:border-[#0d0d0d]',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[var(--font-size-xs)]',
  md: 'h-10 px-4 text-[var(--font-size-base)]',
  lg: 'h-14 px-6 text-[var(--font-size-base)]',
}

/**
 * Industrial Brutalism Button.
 * All variants use sharp corners (0px radius), 2px borders, uppercase bold text.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled}
      className={cn(
        // Base
        'inline-flex items-center justify-center font-bold uppercase tracking-wider',
        'border-[var(--border-width)] outline-none',
        'transition-colors duration-[var(--transition-fast)]',
        'cursor-pointer select-none',
        // Variants + Sizes
        variantClasses[variant],
        sizeClasses[size],
        // Modifiers
        fullWidth && 'w-full',
        disabled && 'cursor-not-allowed opacity-40',
        className,
      )}
    >
      {children}
    </button>
  )
}
