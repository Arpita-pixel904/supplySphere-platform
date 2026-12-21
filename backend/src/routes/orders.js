import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { isValidOrderStatus, validateOrderPayload } from '../validators/schemas.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ data: memoryStore.orders, count: memoryStore.orders.length });
});

router.post('/', (req, res) => {
  const check = validateOrderPayload(req.body);
  if (!check.valid) {
    return res.status(400).json({ error: 'Validation failed', details: check.errors });
  }

  const items = req.body.items.map((item) => {
    const catalogMatch = memoryStore.catalog.find((c) => c.sku === item.sku);
    return {
      sku: item.sku,
      qty: Number(item.qty),
      unitPrice: Number(item.unitPrice ?? catalogMatch?.unitPrice ?? 1000)
    };
  });

  const totalAmount = items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
  const order = {
    id: `PO-${9000 + memoryStore.orders.length + 1}`,
    supplierId: req.body.supplierId,
    items,
    status: 'DRAFT',
    totalAmount
  };
  memoryStore.orders.push(order);
  return res.status(201).json({ data: order });
});

router.patch('/:id/status', (req, res) => {
  const { status } = req.body || {};
  if (!isValidOrderStatus(status)) {
    return res.status(400).json({ error: 'Invalid order status' });
  }

  const order = memoryStore.orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Purchase order not found' });
  }

  order.status = status;
  return res.json({ data: order });
});

export default router;