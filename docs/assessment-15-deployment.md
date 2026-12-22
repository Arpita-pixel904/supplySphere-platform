# Assessment 15 — Production Deployment & Release Handover

## Deliverables
- `render.yaml` — Render Blueprint for `supplysphere-backend` (`GET /health`)
- `vercel.json` — Vercel Next.js build configuration for `frontend`
- Complete Assessments 01–15 documentation under `docs/` and root `README.md`

## Render Backend Deployment
1. Push `main` to `https://github.com/Arpita-pixel904/supplySphere-platform`.
2. In Render, create a **Blueprint** (or Web Service) pointing to `supplySphere-platform` with Root Directory `backend`, Build `npm ci`, Start `npm start`.
3. Verify `https://<your-render-service>.onrender.com/health`.

## Vercel Frontend Deployment
1. Import `Arpita-pixel904/supplySphere-platform` in Vercel with Root Directory `frontend` (Next.js 15.1.9).
2. Add environment variable: `NEXT_PUBLIC_API_BASE_URL=https://<your-render-service>.onrender.com`.
3. Deploy and verify the live MRP console.