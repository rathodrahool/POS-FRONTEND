import { DailySummary, Transaction } from '../types/reports.types'

export const MOCK_SUMMARY: DailySummary = {
  totalSales: 18260,
  totalOrders: 34,
  averageOrderValue: 537,
  salesByPaymentMethod: {
    CASH: 7420,
    CARD: 4640,
    UPI: 6200,
  },
}

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'txn-1', orderNumber: 'ORD-2026-0034', total: 483, paymentMethod: 'UPI', paidAt: '2026-07-11T20:58:12Z', customerName: 'Rohan Gupta' },
  { id: 'txn-2', orderNumber: 'ORD-2026-0033', total: 777, paymentMethod: 'UPI', paidAt: '2026-07-11T20:45:00Z', customerName: 'Aman Sharma' },
  { id: 'txn-3', orderNumber: 'ORD-2026-0032', total: 120, paymentMethod: 'CASH', paidAt: '2026-07-11T20:20:15Z', customerName: 'Walk-in Guest' },
  { id: 'txn-4', orderNumber: 'ORD-2026-0031', total: 950, paymentMethod: 'CARD', paidAt: '2026-07-11T19:50:30Z', customerName: 'Sneha Rao' },
  { id: 'txn-5', orderNumber: 'ORD-2026-0030', total: 320, paymentMethod: 'CASH', paidAt: '2026-07-11T19:15:00Z', customerName: 'Walk-in Guest' },
]
