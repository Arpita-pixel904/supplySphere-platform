import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { evaluateLotQuality, isValidDisposition } from '../quality/qualityGate.js';

const router = Router();

if (!memoryStore.qualityInspections) {
  memoryStore.qualityInspections = [];
}

router.get('/inspections', (_req, res) => {
  res.json({
    data: memoryStore.qualityInspections,
    count: memoryStore.qualityInspections.length
  });
});

router.post('/inspections', (req, res) => {
  const { lotId, sku, sampleSize, defectsFound, maxDefectRatePct, disposition } = req.body || {};

  if (!lotId || typeof lotId !== 'string' || !sku || typeof sku !== 'string') {
    return res.status(400).json({ error: 'lotId and sku are required' });
  }

  const evaluation = evaluateLotQuality({
    lotId: lotId.trim(),
    sku: sku.trim(),
    sampleSize,
    defectsFound,
    maxDefectRatePct
  });

  const finalDisposition = disposition || evaluation.suggestedDisposition;
  if (!isValidDisposition(finalDisposition)) {
    return res.status(400).json({ error: 'Invalid quality disposition' });
  }

  const record = {
    id: `QA-${5000 + memoryStore.qualityInspections.length + 1}`,
    ...evaluation,
    disposition: finalDisposition,
    recordedAt: new Date().toISOString()
  };

  memoryStore.qualityInspections.push(record);
  return res.status(201).json({ data: record });
});

export default router;