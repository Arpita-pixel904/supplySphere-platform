import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { validateSupplierPayload } from '../validators/schemas.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ data: memoryStore.suppliers, count: memoryStore.suppliers.length });
});

router.post('/', (req, res) => {
  const check = validateSupplierPayload(req.body);
  if (!check.valid) {
    return res.status(400).json({ error: 'Validation failed', details: check.errors });
  }

  const supplier = {
    id: `SUP-${100 + memoryStore.suppliers.length + 1}`,
    name: req.body.name.trim(),
    city: req.body.city.trim(),
    rating: Number(req.body.rating ?? 4.5),
    leadTimeDays: check.value.leadTimeDays
  };
  memoryStore.suppliers.push(supplier);
  return res.status(201).json({ data: supplier });
});

export default router;