# Assessment 10 — Observability & Telemetry

## Deliverables
- `backend/src/observability/telemetry.js` — `X-Request-Id` propagation, latency tracking, and trace ring buffer
- `backend/src/routes/observability.js` — `GET /api/v1/observability/metrics` and `GET /api/v1/observability/readiness`
- `backend/src/__tests__/observability.test.js` — Correlation header and metrics tests

## Verification
```cmd
cd backend
npm test