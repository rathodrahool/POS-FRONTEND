import { ReactNode } from 'react'
import { Modal } from './Modal'
import { Button } from './Button'

interface ConfirmationModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string | ReactNode
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'primary'
  isPending?: boolean
}

/**
 * Reusable Confirmation Modal.
 * Aligned with the Industrial Brutalist design system.
 */
export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'CONFIRM',
  cancelText = 'CANCEL',
  variant = 'danger',
  isPending = false,
}: ConfirmationModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      className="max-w-md"
      footer={
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isPending}
          >
            {cancelText}
          </Button>
          <Button
            variant={variant}
            onClick={onConfirm}
            disabled={isPending}
          >
            {isPending ? 'PROCESSING...' : confirmText}
          </Button>
        </div>
      }
    >
      <div className="text-sm font-bold uppercase text-[#0d0d0d] leading-normal tracking-wide">
        {message}
      </div>
    </Modal>
  )
}
