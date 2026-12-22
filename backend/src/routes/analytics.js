import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { computeMrpSnapshot } from '../analytics/mrpEngine.js';

const router = Router();

router.get('/mrp-summary', (_req, res) => {
  const snapshot = computeMrpSnapshot({
    catalog: memoryStore.catalog,
    orders: memoryStore.orders,
    reservations: memoryStore.reservations || []
  });
  res.json({ data: snapshot });
});

router.get('/kpis', (_req, res) => {
  const snapshot = computeMrpSnapshot({
    catalog: memoryStore.catalog,
    orders: memoryStore.orders,
    reservations: memoryStore.reservations || []
  });

  const totalOrders = memoryStore.orders.length || 1;
  const receivedOrders = memoryStore.orders.filter((o) => o.status === 'RECEIVED').length;
  const cancelledOrders = memoryStore.orders.filter((o) => o.status === 'CANCELLED').length;

  res.json({
    data: {
      fillRatePct: Math.round(((totalOrders - cancelledOrders) / totalOrders) * 1000) / 10,
      onTimeCompletionPct: Math.round((receivedOrders / totalOrders) * 1000) / 10,
      replenishAlerts: snapshot.summary.replenishCount,
      openPoValue: snapshot.summary.openPoTotal
    }
  });
});

export default router;