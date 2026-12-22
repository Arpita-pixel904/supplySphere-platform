export function computeMrpSnapshot({ catalog = [], orders = [], reservations = [] }) {
  const activeReservationsBySku = new Map();
  for (const r of reservations) {
    if (r.status === 'RESERVED') {
      activeReservationsBySku.set(r.sku, (activeReservationsBySku.get(r.sku) || 0) + Number(r.qty || 0));
    }
  }

  const skuForecasts = catalog.map((item) => {
    const reservedQty = activeReservationsBySku.get(item.sku) || 0;
    const netAvailable = Math.max(0, Number(item.stockQty || 0) - reservedQty);
    const reorderPoint = Number(item.reorderPoint || 0);
    const safetyBuffer = Math.ceil(reorderPoint * 0.25);
    const suggestedOrderQty =
      netAvailable <= reorderPoint ? Math.max(safetyBuffer, reorderPoint * 2 - netAvailable) : 0;

    return {
      sku: item.sku,
      name: item.name,
      onHand: Number(item.stockQty || 0),
      reservedQty,
      netAvailable,
      reorderPoint,
      suggestedOrderQty,
      status: suggestedOrderQty > 0 ? 'REPLENISH_REQUIRED' : 'HEALTHY'
    };
  });

  const openPoTotal = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const replenishCount = skuForecasts.filter((f) => f.status === 'REPLENISH_REQUIRED').length;

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      totalSkus: catalog.length,
      replenishCount,
      openPoCount: orders.filter((o) => o.status !== 'CANCELLED').length,
      openPoTotal
    },
    skuForecasts
  };
}