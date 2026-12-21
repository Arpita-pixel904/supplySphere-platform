export async function generateSupplyRecommendation({ prompt, catalog, orders }) {
  const lowStockItems = catalog.filter((item) => item.stockQty <= item.reorderPoint);
  const activeOrders = orders.filter((order) => order.status !== 'CANCELLED');

  return {
    provider: process.env.AI_PROVIDER || 'mock',
    prompt: prompt || 'Evaluate replenishment and SLA risks',
    lowStockSkus: lowStockItems.map((i) => i.sku),
    activeOrderCount: activeOrders.length,
    recommendation:
      lowStockItems.length > 0
        ? `Prioritize replenishment POs for ${lowStockItems.map((i) => i.sku).join(', ')} and verify backup supplier lead times.`
        : 'Inventory levels are healthy across tracked SKUs; maintain scheduled QA inspections.'
  };
}