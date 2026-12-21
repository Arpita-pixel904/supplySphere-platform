import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { validateCatalogItem } from '../validators/schemas.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ data: memoryStore.catalog, count: memoryStore.catalog.length });
});

router.post('/', (req, res) => {
  const check = validateCatalogItem(req.body);
  if (!check.valid) {
    return res.status(400).json({ error: 'Validation failed', details: check.errors });
  }

  const existing = memoryStore.catalog.find((item) => item.sku === req.body.sku.trim());
  if (existing) {
    return res.status(409).json({ error: `SKU ${req.body.sku} already exists` });
  }

  const item = {
    sku: req.body.sku.trim(),
    name: req.body.name.trim(),
    supplierId: req.body.supplierId || 'SUP-101',
    stockQty: Number(req.body.stockQty),
    reorderPoint: Number(req.body.reorderPoint ?? 50),
    unitPrice: Number(req.body.unitPrice)
  };
  memoryStore.catalog.push(item);
  return res.status(201).json({ data: item });
});

export default router;