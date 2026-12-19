# WheelSpot — Phase 1

Smart parking discovery demo for Nagpur. Phase 1 supports parking discovery, sample map locations, search/filters, role-based accounts, owner submissions and admin review. It intentionally does **not** implement booking, slot reservation, payments, QR validation or any transaction flow.

## Requirements
- Node.js 20 or newer
- MongoDB Atlas URI (required to start the backend)

## Start
1. In `backend/`, copy `.env.example` to `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`. Never commit `.env`.
2. In `backend/`, run `npm install`, then `npm run dev`.
3. In another terminal, in `frontend/`, run `npm install`, then `npm run dev`.
4. Open http://localhost:3000. The backend health endpoint is http://localhost:5000/api/health.

MongoDB Atlas must be configured before the backend starts. Demo parking cards are illustrative backend responses, not verified real locations; user accounts and owner submissions are stored in MongoDB.

## Admin account
For a database-backed demo, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`, then run `npm run seed:admin` from `backend/`. This creates a hashed-password admin account. Keep these credentials private and change them after the demo.

## Environment
See `backend/.env.example` and `frontend/.env.example`. Configure production values on the hosting provider; do not deploy with localhost URLs.
