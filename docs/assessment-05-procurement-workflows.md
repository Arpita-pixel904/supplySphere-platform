# Assessment 05 — Procurement Workflows & SLA Scoring

## Deliverables
- `backend/src/workflows/poStateMachine.js` — Strict PO lifecycle transitions and SLA scoring
- `backend/src/routes/approvals.js` — `GET /api/v1/approvals/supplier-scores` and `POST /api/v1/approvals/orders/:id/transition`
- `backend/src/__tests__/approvals.test.js` — Transition guard (`409`) and scoring tests

## Verification
```cmd
cd backend
npm test