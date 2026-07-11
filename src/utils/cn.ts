import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges Tailwind CSS class names safely, resolving conflicts.
 * Use this instead of string concatenation for all conditional class logic.
 *
 * @example
 * cn('px-4 py-2', isActive && 'bg-indigo-600 text-white', className)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
