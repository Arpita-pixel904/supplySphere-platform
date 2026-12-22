# Assessment 13 — Load Testing & Performance Benchmarks

## Deliverables
- `backend/scripts/loadTest.js` — Concurrent HTTP benchmark across `/health`, `/api/v1/sellers`, `/api/v1/catalog`, and `/api/v1/analytics/mrp-summary`
- `npm run loadtest` script in `backend/package.json` reporting RPS, average latency, and p95 latency

## Verification
```cmd
cd backend
npm run loadtest