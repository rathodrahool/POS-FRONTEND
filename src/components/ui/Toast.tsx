import { useToastStore, ToastMessage } from '@/hooks/useToast'
import { cn } from '@/utils/cn'

interface ToastItemProps {
  toast: ToastMessage
}

function ToastItem({ toast }: ToastItemProps) {
  const dismiss = useToastStore((state) => state.dismiss)

  const handleDismiss = () => {
    dismiss(toast.id)
  }

  // Type styling
  const typeConfigs = {
    success: {
      bg: 'bg-emerald-400 text-black',
      icon: 'check_circle',
    },
    error: {
      bg: 'bg-[#ff3b00] text-white',
      icon: 'error',
    },
    info: {
      bg: 'bg-cyan-300 text-black',
      icon: 'info',
    },
  }

  const { bg, icon } = typeConfigs[toast.type] || typeConfigs.info

  return (
    <div
      role="alert"
      className={cn(
        'flex items-center gap-3 px-4 py-3 border-2 border-black font-bold text-sm uppercase tracking-wide',
        'transition-transform duration-200 animate-slide-in',
        bg
      )}
    >
      <span className="material-symbols-outlined !text-[20px] shrink-0">{icon}</span>
      <span className="flex-1 break-words">{toast.message}</span>
      <button
        type="button"
        onClick={handleDismiss}
        className={cn(
          'flex items-center justify-center p-0.5 border border-transparent rounded cursor-pointer hover:border-black/50 hover:bg-black/10 shrink-0 transition-colors',
          toast.type === 'error' ? 'hover:bg-white/20' : 'hover:bg-black/10'
        )}
      >
        <span className="material-symbols-outlined !text-[18px]">close</span>
      </button>
    </div>
  )
}

export function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts)

  return (
    <div
      aria-live="assertive"
      aria-instant="true"
      className="fixed right-4 bottom-4 z-50 flex flex-col gap-3 min-w-[280px] max-w-[380px] pointer-events-auto"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}
