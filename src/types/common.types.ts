/** Order type — how the customer is ordering */
export type OrderType = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';

/** Live status of a restaurant table */
export type TableStatus = 'FREE' | 'OCCUPIED' | 'RESERVED';

/** Payment methods available at checkout */
export type PaymentMethod = 'CASH' | 'CARD' | 'UPI';

/** Overall status of an order */
export type OrderStatus =
  | 'PENDING'
  | 'IN_KITCHEN'
  | 'READY'
  | 'SERVED'
  | 'BILLED'
  | 'PAID'
  | 'CANCELLED';

/** A single line item inside an order */
export interface OrderLineItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

/** Generic select option (used for dropdowns, filters) */
export interface SelectOption<T = string> {
  label: string;
  value: T;
}

/** Generic key-value record */
export type Dictionary<T = unknown> = Record<string, T>;
