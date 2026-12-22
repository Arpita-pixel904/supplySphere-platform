# Assessment 14 — Incident Simulation & Runbook Drills

## Deliverables
- `backend/src/resilience/incidentDrill.js` — SEV-1/SEV-2 drill catalog (`db_pool_exhaustion`, `webhook_timeout`, `supplier_sla_breach`)
- `backend/src/routes/incidents.js` — Scenario listing, simulation trigger, and drill audit log
- `backend/src/__tests__/incidents.test.js` — Validation and mitigation drill tests

## Verification
```cmd
cd backend
npm test