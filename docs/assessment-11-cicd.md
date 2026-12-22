# Assessment 11 — CI/CD Automation & Quality Gates

## Deliverables
- `.github/workflows/ci.yml` — Parallel `backend-tests` and `frontend-build` checks on `main` pushes and PRs

## Local Verification Before Push
```cmd
cd backend
npm test
cd ..\frontend
npm run build