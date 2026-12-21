import { Router } from 'express';
import {
  createReservation,
  listReservations,
  releaseReservation
} from '../repositories/supplyRepository.js';

const router = Router();

router.get('/', async (_req, res) => {
  const data = await listReservations();
  res.json({ data, count: data.length });
});

router.post('/', async (req, res) => {
  const sku = typeof req.body?.sku === 'string' ? req.body.sku.trim() : '';
  const warehouseCode =
    typeof req.body?.warehouseCode === 'string' && req.body.warehouseCode.trim()
      ? req.body.warehouseCode.trim()
      : 'WH-PNQ-01';
  const qty = Number(req.body?.qty);

  if (!sku || !Number.isFinite(qty) || qty <= 0) {
    return res.status(400).json({ error: 'Valid sku and positive qty are required' });
  }

  const result = await createReservation({ sku, warehouseCode, qty });
  if (result.error) {
    return res.status(result.status).json({ error: result.message });
  }
  return res.status(201).json({ data: result.data });
});

router.patch('/:id/release', async (req, res) => {
  const result = await releaseReservation(req.params.id);
  if (result.error) {
    return res.status(result.status).json({ error: result.message });
  }
  return res.json({ data: result.data });
});

export default router;