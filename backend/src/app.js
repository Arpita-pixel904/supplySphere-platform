import express from 'express';
import cors from 'cors';
import { securityHeaders, createRateLimiter, requireRole } from './middleware/security.js';
import { telemetryMiddleware } from './observability/telemetry.js';
import sellersRouter from './routes/sellers.js';
import catalogRouter from './routes/catalog.js';
import ordersRouter from './routes/orders.js';
import reservationsRouter from './routes/reservations.js';
import approvalsRouter from './routes/approvals.js';
import analyticsRouter from './routes/analytics.js';
import qualityRouter from './routes/quality.js';
import integrationsRouter from './routes/integrations.js';
import observabilityRouter from './routes/observability.js';
import incidentsRouter from './routes/incidents.js';
import aiRouter from './routes/ai.js';

const app = express();

app.use(telemetryMiddleware);
app.use(securityHeaders);
app.use(createRateLimiter({ windowMs: 60_000, maxRequests: 200 }));
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'supplysphere-backend', assessment: 14 });
});

app.use('/api/v1/sellers', sellersRouter);
app.use('/api/v1/catalog', catalogRouter);
app.use('/api/v1/orders', ordersRouter);
app.use('/api/v1/reservations', reservationsRouter);
app.use('/api/v1/approvals', requireRole('manager'), approvalsRouter);
app.use('/api/v1/analytics', analyticsRouter);
app.use('/api/v1/quality', qualityRouter);
app.use('/api/v1/integrations', requireRole('manager'), integrationsRouter);
app.use('/api/v1/observability', observabilityRouter);
app.use('/api/v1/incidents', requireRole('manager'), incidentsRouter);
app.use('/api/v1/ai', aiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

export default app;