# Ticket sales and event booking (frontend)

Next.js 16 + React 19 + TypeScript + Tailwind UI for browsing events, online checkout, organizer desks, POS cash sales, and scanner check-in. Talks to the Django API in [ticket-sales-event-booking-system-backend](https://github.com/Yab1/ticket-sales-event-booking-system-backend).

## Requirements

- Backend API running on port 8000 (Docker Compose from the backend repo)
- For Yarn: Node `>=20.14.0` and Yarn 4
- Or Docker only (no Node install needed for the frontend)

## Setup

### 1. Backend

```bash
# in ticket-sales-event-booking-system-backend
cp .env.example .env
docker compose up --build
```

API: http://localhost:8000 · Docs: http://localhost:8000/docs/

### 2. Frontend (pick one)

**Docker (recommended for reviewers)**

```bash
# in ticket-sales-event-booking-system-frontend
cp .env.example .env
docker compose up --build
```

Open http://localhost:3000. Compose reaches the host API at `http://host.docker.internal:8000` by default.

**Yarn (local development)**

```bash
yarn install
cp .env.example .env.local
# API_URL=http://localhost:8000
yarn dev
```

## Demo accounts

Same seed as the backend. Password for every role: `NotAWeakPassw0rd!`

| Role          | Email               |
| ------------- | ------------------- |
| Administrator | admin@demo.test     |
| Organizer     | organizer@demo.test |
| Attendee      | attendee@demo.test  |
| Point of sale | pos@demo.test       |
| Scanner       | scanner@demo.test   |

## What to try

1. **Attendee** — browse `/events`, buy a ticket (simulated payment), open `/tickets` and show the QR.
2. **Organizer** — `/organizer` events, team (POS/scanner), balance and payouts, `/organizer/sales`.
3. **POS** — `/pos` cash sale for an assigned event, `/pos/sales` history.
4. **Scanner** — stay signed in, scan a ticket QR with a phone (opens `/scan/check-in/...`) or paste the token on `/scan`.
5. **Admin** — approve organizers, fees, payouts on `/admin`.

## Scripts

| Script                      | What it does                                 |
| --------------------------- | -------------------------------------------- |
| `yarn dev`                  | Dev server on :3000                          |
| `yarn check-types`          | TypeScript                                   |
| `yarn test`                 | Vitest unit tests                            |
| `yarn test:e2e`             | Playwright smoke (build first; uses :3001)   |
| `yarn check`                | Types, format, lint, tests, production build |
| `yarn build`                | Production build                             |
| `docker compose up --build` | Production image on :3000                    |

## Notes for reviewers

- Browser calls this app’s `/api/...` BFF; the BFF forwards to `API_URL` (`/api/v1/...` on Django).
- Auth cookies are HTTP-only (`access_token`, `refresh_token`).
- Prices and inventory are never trusted from the client; totals come from the API.
- Ticket QR encodes a check-in URL; door staff can also paste the token manually.
- Forgot/reset password UI exists; request reset still depends on backend mail config.
