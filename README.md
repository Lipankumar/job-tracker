# Job Tracker

Track job applications across Saved, Applied, Interview, Offer and Rejected, with notes and a history for each job.

## Tech stack
React 18 (Vite), HTML, CSS, Node.js 20+, Express 5, MySQL 8 (jobs), MongoDB 7 (notes and activity), Docker Compose.

## High-level architecture
```mermaid
flowchart LR
  U[User] --> R[React app :5173]
  R -->|/api REST via Vite proxy| E[Express API :4000]
  E -->|jobs and status| M[(MySQL)]
  E -->|notes and activity| G[(MongoDB)]
```

## How it works: changing a status
```mermaid
sequenceDiagram
  participant U as User
  participant R as React
  participant E as Express
  participant M as MySQL
  participant G as MongoDB
  U->>R: Pick a new status
  R->>E: PATCH /api/jobs/:id
  E->>M: Check job, update status
  E->>G: Log the change
  E-->>R: 204 No Content
  R->>E: GET /api/jobs
  E->>M: Select jobs
  E-->>R: Job list
  R-->>U: Card moves column
```

## Run locally
```bash
docker compose up -d            # MySQL and MongoDB (give MySQL ~30s on first run)

cd server && cp .env.example .env && npm install && npm run dev

# in a second terminal
cd client && npm install && npm run dev
```
Open http://localhost:5173

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/jobs | List jobs |
| POST | /api/jobs | Add a job |
| PATCH | /api/jobs/:id | Change status |
| DELETE | /api/jobs/:id | Delete job and its activity |
| GET | /api/jobs/:id/activity | Notes and history |
| POST | /api/jobs/:id/activity | Add a note |

## Project structure
```
client/   React UI
server/   Express API, schema.sql
docker-compose.yml
```

## Not included yet
Login (the app is single-user, for local use only), editing job details, tests, deployment. MySQL and MongoDB writes are not in one transaction.
