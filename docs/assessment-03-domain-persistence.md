# Assessment 03 — Core Domain Modules & Persistence Layer

## Added Capabilities
- `backend/src/db/pool.js` — Optional PostgreSQL pool guarded by `USE_POSTGRES=true` and `DATABASE_URL`
- `backend/src/repositories/supplyRepository.js` — Stock reservation availability checks, release logic, and in-memory fallback
- `backend/src/routes/reservations.js` — `GET`, `POST`, and `PATCH /:id/release` routes under `/api/v1/reservations`

## Verification
```cmd
cd backend
npm test