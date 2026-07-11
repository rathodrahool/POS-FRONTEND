import { api } from '@/lib/axios'
import { Bill, PayBillPayload } from '../types/billing.types'
import { MOCK_BILLS } from '../mocks/billing.mock'

const USE_MOCKS = true

/**
 * Fetch bill details by order ID.
 */
export async function getBillByOrderId(orderId: string): Promise<Bill> {
  if (USE_MOCKS) {
    const bill = MOCK_BILLS[orderId]
    if (bill) return Promise.resolve(bill)
    
    // Auto-spawn fallback preview bill on checkout mapping simulation
    const freshBill: Bill = {
      id: orderId,
      orderNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      orderType: 'TAKEAWAY',
      subtotal: 680,
      tax: 34,
      total: 714,
      isPaid: false,
      items: [
        { id: 'auto-1', name: 'Classic Burger', quantity: 2, unitPrice: 280, totalPrice: 560, productId: 'prod-4' },
        { id: 'auto-2', name: 'Garlic Bread', quantity: 1, unitPrice: 120, totalPrice: 120, productId: 'prod-8' },
      ],
    }
    MOCK_BILLS[orderId] = freshBill
    return Promise.resolve(freshBill)
  }
  const response = await api.get(`/bills/${orderId}`)
  return response.data
}

/**
 * Log a payment capture action for a bill.
 */
export async function payBill(orderId: string, payload: PayBillPayload): Promise<Bill> {
  if (USE_MOCKS) {
    const bill = MOCK_BILLS[orderId]
    if (!bill) throw new Error('Bill not found')
    bill.isPaid = true
    bill.paidAt = new Date().toISOString()
    bill.paymentMethod = payload.paymentMethod
    bill.customerName = payload.customerName || 'Walk-in Guest'
    return Promise.resolve(bill)
  }
  const response = await api.post(`/bills/${orderId}/pay`, payload)
  return response.data
}
