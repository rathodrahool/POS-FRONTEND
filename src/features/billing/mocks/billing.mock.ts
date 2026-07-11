import { Bill } from '../types/billing.types'

// Mock state database simulation for generated bills
export const MOCK_BILLS: Record<string, Bill> = {
  'order-101': {
    id: 'order-101',
    orderNumber: 'ORD-2026-0001',
    orderType: 'DINE_IN',
    tableNumber: 2,
    subtotal: 440,
    tax: 22,
    total: 462,
    isPaid: false,
    items: [
      { id: 'li-1', name: 'Spicy Wings', quantity: 1, unitPrice: 320, totalPrice: 320, productId: 'prod-1' },
      { id: 'li-2', name: 'Garlic Bread', quantity: 1, unitPrice: 120, totalPrice: 120, productId: 'prod-8' },
    ],
  },
  'order-102': {
    id: 'order-102',
    orderNumber: 'ORD-2026-0002',
    orderType: 'DINE_IN',
    tableNumber: 4,
    subtotal: 740,
    tax: 37,
    total: 777,
    isPaid: true,
    paidAt: '2026-07-11T20:45:00Z',
    paymentMethod: 'UPI',
    customerName: 'Aman Sharma',
    items: [
      { id: 'li-3', name: 'Classic Burger', quantity: 2, unitPrice: 280, totalPrice: 560, productId: 'prod-4' },
      { id: 'li-4', name: 'Craft Cola', quantity: 2, unitPrice: 90, totalPrice: 180, productId: 'prod-7' },
    ],
  },
}
