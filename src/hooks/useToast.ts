import { create } from 'zustand'

export interface ToastMessage {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
  duration?: number
}

interface ToastState {
  toasts: ToastMessage[]
  addToast: (message: string, type?: 'success' | 'error' | 'info', duration?: number) => void
  dismiss: (id: string) => void
  showSuccess: (message: string, duration?: number) => void
  showError: (message: string, duration?: number) => void
  showInfo: (message: string, duration?: number) => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  addToast: (message, type = 'info', duration = 4000) => {
    const id = Math.random().toString(36).substring(2, 9)
    set((state) => ({
      toasts: [...state.toasts, { id, message, type, duration }],
    }))
    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }))
      }, duration)
    }
  },
  dismiss: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },
  showSuccess: (message, duration) => {
    useToastStore.getState().addToast(message, 'success', duration)
  },
  showError: (message, duration) => {
    useToastStore.getState().addToast(message, 'error', duration)
  },
  showInfo: (message, duration) => {
    useToastStore.getState().addToast(message, 'info', duration)
  },
}))

export const toast = {
  success: (message: string, duration?: number) => useToastStore.getState().showSuccess(message, duration),
  error: (message: string, duration?: number) => useToastStore.getState().showError(message, duration),
  info: (message: string, duration?: number) => useToastStore.getState().showInfo(message, duration),
}
