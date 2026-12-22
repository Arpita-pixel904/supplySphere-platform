import crypto from 'node:crypto';

const metricsState = {
  totalRequests: 0,
  errorResponses: 0,
  totalLatencyMs: 0,
  recentTraces: []
};

export function telemetryMiddleware(req, res, next) {
  const startedAt = process.hrtime.bigint();
  const traceId = String(req.headers['x-request-id'] || `tr_${crypto.randomUUID().slice(0, 8)}`);

  req.traceId = traceId;
  res.setHeader('X-Request-Id', traceId);

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    metricsState.totalRequests += 1;
    metricsState.totalLatencyMs += durationMs;
    if (res.statusCode >= 400) {
      metricsState.errorResponses += 1;
    }

    metricsState.recentTraces.push({
      traceId,
      method: req.method,
      path: req.originalUrl || req.url,
      statusCode: res.statusCode,
      durationMs: Math.round(durationMs * 100) / 100,
      timestamp: new Date().toISOString()
    });

    if (metricsState.recentTraces.length > 50) {
      metricsState.recentTraces.shift();
    }
  });

  next();
}

export function getTelemetrySnapshot() {
  const avgLatencyMs =
    metricsState.totalRequests > 0
      ? Math.round((metricsState.totalLatencyMs / metricsState.totalRequests) * 100) / 100
      : 0;

  return {
    totalRequests: metricsState.totalRequests,
    errorResponses: metricsState.errorResponses,
    errorRatePct:
      metricsState.totalRequests > 0
        ? Math.round((metricsState.errorResponses / metricsState.totalRequests) * 10000) / 100
        : 0,
    avgLatencyMs,
    recentTraces: metricsState.recentTraces.slice(-20)
  };
}

export function resetTelemetry() {
  metricsState.totalRequests = 0;
  metricsState.errorResponses = 0;
  metricsState.totalLatencyMs = 0;
  metricsState.recentTraces = [];
}