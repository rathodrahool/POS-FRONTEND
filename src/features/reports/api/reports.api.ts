import { api } from '@/lib/axios'
import { DailySummary, Transaction } from '../types/reports.types'
import { MOCK_SUMMARY, MOCK_TRANSACTIONS } from '../mocks/reports.mock'

const USE_MOCKS = true

/**
 * Fetch general revenue statistics summary.
 */
export async function getDailySummary(): Promise<DailySummary> {
  if (USE_MOCKS) {
    return Promise.resolve(MOCK_SUMMARY)
  }
  const response = await api.get('/reports/summary')
  return response.data
}

/**
 * Fetch past paid transactions details list.
 */
export async function getTransactions(): Promise<Transaction[]> {
  if (USE_MOCKS) {
    return Promise.resolve(MOCK_TRANSACTIONS)
  }
  const response = await api.get('/reports/transactions')
  return response.data
}
