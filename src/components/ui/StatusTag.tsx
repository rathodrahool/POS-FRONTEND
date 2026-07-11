import { cn } from '@/utils/cn'

interface StatusTagProps {
  label: string
  status?: 'success' | 'alert' | 'neutral' | 'info'
  className?: string
}

const statusClasses = {
  success: 'bg-white text-black border-black',
  alert: 'bg-[#ff3b00] text-white border-[#ff3b00]',
  neutral: 'bg-[#f5f5f5] text-black border-black',
  info: 'bg-[#0d0d0d] text-white border-black',
}

/**
 * StatusTag — simple industrial brutalism indicator label.
 * Flat, uppercase bold, sharp corners, 2px borders.
 */
export function StatusTag({ label, status = 'neutral', className }: StatusTagProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center justify-center px-3 py-1',
        'text-[var(--font-size-sm)] font-bold uppercase tracking-wider',
        'border-[var(--border-width)]',
        statusClasses[status],
        className,
      )}
    >
      {label}
    </div>
  )
}
