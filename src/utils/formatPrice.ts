/**
 * Format a number as Indian Rupee currency.
 * e.g. 1234.5 → "₹1,234.50"
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format a raw price number for display without currency symbol.
 * e.g. 1234.5 → "1,234.50"
 */
export function formatPriceRaw(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
