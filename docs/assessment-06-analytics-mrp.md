# Assessment 06 — Supply Chain Analytics & MRP Forecasting

## Deliverables
- `backend/src/analytics/mrpEngine.js` — Net available stock calculation minus active reservations and reorder suggestions
- `backend/src/routes/analytics.js` — `GET /api/v1/analytics/mrp-summary` and `GET /api/v1/analytics/kpis`
- `backend/src/__tests__/analytics.test.js` — MRP replenishment and KPI test suite

## Verification
```cmd
cd backend
npm test