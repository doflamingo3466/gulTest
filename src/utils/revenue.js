export function isRevenueOrder(order) {
  if (String(order?.status || '').toLowerCase() === 'cancelled') return false;
  if (String(order?.paymentStatus || '').toLowerCase() === 'refunded') return false;
  const method = String(order?.paymentMethod || '').toLowerCase();
  if (method === 'cash on delivery')
    return String(order?.status || '').toLowerCase() === 'delivered';
  if (method === 'advance payment')
    return String(order?.paymentStatus || '').toLowerCase() === 'paid';
  return false;
}
export function revenueOrders(orders = []) {
  return orders.filter(isRevenueOrder);
}
