# Assessment 09 — Security Hardening & RBAC

## Deliverables
- `backend/src/middleware/security.js` — Security headers, in-memory rate limiter, and `x-role` RBAC middleware
- Protected `/api/v1/approvals` and `/api/v1/integrations` routes for `manager` / `admin` roles
- `backend/src/__tests__/security.test.js` — Header and `403` / `200` RBAC tests

## Verification
```cmd
cd backend
npm test