# Assessment 08 — External Integrations & Signed Webhooks

## Deliverables
- `backend/src/integrations/erpWebhookClient.js` — HMAC-SHA256 webhook signing and dry-run/live dispatch
- `backend/src/routes/integrations.js` — `POST /api/v1/integrations/webhooks/dispatch` and `GET /api/v1/integrations/webhooks`
- `backend/src/__tests__/integrations.test.js` — Signature and audit log tests

## Verification
```cmd
cd backend
npm test