/**
 * Amounts from the API are kwacha numbers (35.5 is K35.50). Add them up in
 * ngwee, because 35.1 * 3 is 105.30000000000001 in floating point and the
 * backend rejects amounts with more than two decimals.
 */
export function cartSubtotal(items: ReadonlyArray<{ price: number; quantity: number }>): number {
  return items.reduce((ngwee, item) => ngwee + Math.round(item.price * 100) * item.quantity, 0) / 100;
}

/**
 * How much rewards credit an order can use. Credit pays for products, not fees, and K1 is
 * left to pay because a payment of nothing can't be confirmed. The backend applies the same limits.
 */
export function usableCredit(balance: number, subtotal: number, total: number): number {
  return Math.max(0, Math.min(balance, subtotal, Math.round((total - 1) * 100) / 100));
}
