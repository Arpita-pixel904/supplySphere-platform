import { Router } from 'express';
import { getTelemetrySnapshot } from '../observability/telemetry.js';

const router = Router();

router.get('/metrics', (_req, res) => {
  res.json({ data: getTelemetrySnapshot() });
});

router.get('/readiness', (_req, res) => {
  res.json({
    status: 'ready',
    uptimeSec: Math.round(process.uptime()),
    memoryRssMb: Math.round((process.memoryUsage().rss / (1024 * 1024)) * 100) / 100
  });
});

export default router;