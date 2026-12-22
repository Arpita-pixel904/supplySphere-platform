const ALLOWED_TRANSITIONS = {
  DRAFT: ['APPROVED', 'CANCELLED'],
  APPROVED: ['DISPATCHED', 'CANCELLED'],
  DISPATCHED: ['RECEIVED'],
  RECEIVED: [],
  CANCELLED: []
};

export function canTransitionPo(currentStatus, nextStatus) {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
}

export function computeSupplierSlaScore(supplier, orders = []) {
  const supplierOrders = orders.filter((o) => o.supplierId === supplier.id);
  const completed = supplierOrders.filter((o) => o.status === 'RECEIVED').length;
  const cancelled = supplierOrders.filter((o) => o.status === 'CANCELLED').length;
  const leadTimeBonus = Math.max(0, 14 - Number(supplier.leadTimeDays || 7)) * 1.5;
  const ratingScore = Number(supplier.rating || 4.0) * 15;
  const reliabilityDelta = completed * 4 - cancelled * 8;
  const rawScore = ratingScore + leadTimeBonus + reliabilityDelta;

  return Math.max(0, Math.min(100, Math.round(rawScore * 10) / 10));
}