import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { canTransitionPo, computeSupplierSlaScore } from '../workflows/poStateMachine.js';

const router = Router();

router.get('/supplier-scores', (_req, res) => {
  const scores = memoryStore.suppliers.map((supplier) => ({
    supplierId: supplier.id,
    name: supplier.name,
    city: supplier.city,
    leadTimeDays: supplier.leadTimeDays,
    slaScore: computeSupplierSlaScore(supplier, memoryStore.orders)
  }));
  res.json({ data: scores, count: scores.length });
});

router.post('/orders/:id/transition', (req, res) => {
  const nextStatus = req.body?.nextStatus;
  const order = memoryStore.orders.find((o) => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ error: 'Purchase order not found' });
  }
  if (!canTransitionPo(order.status, nextStatus)) {
    return res.status(409).json({
      error: `Invalid transition from ${order.status} to ${nextStatus}`
    });
  }

  order.status = nextStatus;
  return res.json({ data: order });
});

export default router;