import { Router } from 'express';
import { memoryStore } from '../store/memoryStore.js';
import { dispatchErpEvent } from '../integrations/erpWebhookClient.js';

const router = Router();

if (!memoryStore.webhookLogs) {
  memoryStore.webhookLogs = [];
}

router.get('/webhooks', (_req, res) => {
  res.json({
    data: memoryStore.webhookLogs,
    count: memoryStore.webhookLogs.length
  });
});

router.post('/webhooks/dispatch', async (req, res) => {
  const eventType = typeof req.body?.eventType === 'string' ? req.body.eventType.trim() : '';
  if (!eventType) {
    return res.status(400).json({ error: 'eventType is required' });
  }

  const result = await dispatchErpEvent({
    eventType,
    data: req.body?.data || {},
    targetUrl: req.body?.targetUrl || process.env.ERP_WEBHOOK_URL,
    secret: process.env.ERP_WEBHOOK_SECRET
  });

  const logEntry = {
    id: result.payload.id,
    eventType,
    mode: result.mode,
    delivered: result.delivered,
    signature: result.signature,
    dispatchedAt: result.payload.timestamp
  };

  memoryStore.webhookLogs.push(logEntry);
  return res.status(202).json({ data: { log: logEntry, payload: result.payload } });
});

export default router;