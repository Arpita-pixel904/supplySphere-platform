import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { generateSupplyRecommendation } from '../services/llmOrchestrator.js';

const router = Router();

router.post('/recommend', async (req, res) => {
  const result = await generateSupplyRecommendation({
    prompt: req.body?.prompt,
    catalog: memoryStore.catalog,
    orders: memoryStore.orders
  });
  return res.json({ data: result });
});

export default router;