import { Table, OrderPreview } from '../types/table.types'

// Generate 30 tables matching h6.html's active list
const activeTableBalances: Record<number, number> = {
  2: 45.20,
  4: 112.50,
  7: 89.00,
  10: 14.30,
  15: 230.15,
  18: 67.90,
  22: 8.50,
}

export const MOCK_TABLES: Table[] = Array.from({ length: 15 }, (_, idx) => {
  const tableNum = idx + 1
  const isActive = !!activeTableBalances[tableNum]

  return {
    id: `tbl-${tableNum}`,
    number: tableNum,
    capacity: tableNum % 2 === 0 ? 4 : 2,
    status: isActive ? 'OCCUPIED' : 'FREE',
    currentOrderId: isActive ? `order-${100 + tableNum}` : null,
  }
})

// Create preview detail entries with exact sums matching h6.html
export const MOCK_ORDER_PREVIEWS: Record<string, OrderPreview> = {
  'order-102': {
    orderId: 'order-102',
    tableId: 'tbl-2',
    tableName: 'TABLE 2',
    subtotal: 41.85,
    tax: 3.35,
    total: 45.20,
    items: [
      { id: 'li-b01', name: 'Wagyu Burger', quantity: 2, unitPrice: 18.00, totalPrice: 36.00, productId: 'prod-b01' },
      { id: 'li-d02', name: 'Cola (Can)', quantity: 2, unitPrice: 2.50, totalPrice: 5.00, productId: 'prod-d02' },
    ],
  },
  'order-104': {
    orderId: 'order-104',
    tableId: 'tbl-4',
    tableName: 'TABLE 4',
    subtotal: 104.17,
    tax: 8.33,
    total: 112.50,
    items: [
      { id: 'li-p01', name: 'Margherita Pizza', quantity: 5, unitPrice: 14.00, totalPrice: 70.00, productId: 'prod-p01' },
      { id: 'li-d03', name: 'Craft Beer (IPA)', quantity: 4, unitPrice: 7.00, totalPrice: 28.00, productId: 'prod-d03' },
    ],
  },
  'order-107': {
    orderId: 'order-107',
    tableId: 'tbl-7',
    tableName: 'TABLE 7',
    subtotal: 82.41,
    tax: 6.59,
    total: 89.00,
    items: [
      { id: 'li-p01', name: 'Margherita Pizza', quantity: 5, unitPrice: 14.00, totalPrice: 70.00, productId: 'prod-p01' },
      { id: 'li-d03', name: 'Craft Beer (IPA)', quantity: 2, unitPrice: 7.00, totalPrice: 14.00, productId: 'prod-d03' },
    ],
  },
  'order-110': {
    orderId: 'order-110',
    tableId: 'tbl-10',
    tableName: 'TABLE 10',
    subtotal: 13.24,
    tax: 1.06,
    total: 14.30,
    items: [
      { id: 'li-p01', name: 'Margherita Pizza', quantity: 1, unitPrice: 14.00, totalPrice: 14.00, productId: 'prod-p01' },
    ],
  },
  'order-115': {
    orderId: 'order-115',
    tableId: 'tbl-15',
    tableName: 'TABLE 15',
    subtotal: 213.10,
    tax: 17.05,
    total: 230.15,
    items: [
      { id: 'li-b01', name: 'Wagyu Burger', quantity: 10, unitPrice: 18.00, totalPrice: 180.00, productId: 'prod-b01' },
      { id: 'li-s01', name: 'Truffle Fries', quantity: 4, unitPrice: 8.00, totalPrice: 32.00, productId: 'prod-s01' },
    ],
  },
  'order-118': {
    orderId: 'order-118',
    tableId: 'tbl-18',
    tableName: 'TABLE 18',
    subtotal: 62.87,
    tax: 5.03,
    total: 67.90,
    items: [
      { id: 'li-b02', name: 'Beef Burger Double', quantity: 3, unitPrice: 16.00, totalPrice: 48.00, productId: 'prod-b02' },
      { id: 'li-s02', name: 'Garlic Bread', quantity: 2, unitPrice: 6.50, totalPrice: 13.00, productId: 'prod-s02' },
    ],
  },
  'order-122': {
    orderId: 'order-122',
    tableId: 'tbl-22',
    tableName: 'TABLE 22',
    subtotal: 7.87,
    tax: 0.63,
    total: 8.50,
    items: [
      { id: 'li-s02', name: 'Garlic Bread', quantity: 1, unitPrice: 6.50, totalPrice: 6.50, productId: 'prod-s02' },
    ],
  },
}
