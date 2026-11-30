
# ReturnDesk

ReturnDesk is a small returns-management desk for support agents. It was built as a practical full-stack take-home: a Next.js frontend, a separate Express API, and PostgreSQL via Prisma.

## What is included

- JWT login for the seeded agent.
- Create return requests with generated readable references.
- PostgreSQL-backed list search, filters, sort, and pagination.
- Request detail views with chronological, append-only notes.
- Server-enforced status lifecycle, approval resolution rules, locked records, live-request protection, and soft deletion.
- Responsive, utility-class Tailwind UI with loading, empty, validation, and API-error states.
- Prisma migration plus a seed script with 30 requests, all statuses/reasons, and sample notes.

## Stack

| Area | Choice |
| --- | --- |
| Client | Next.js App Router, React, JavaScript, JSX, Tailwind CSS |
| API | Express.js, JavaScript |
| Database | PostgreSQL / Neon |
| Data access | Prisma |
| Validation | Zod |
| Authentication | JWT bearer token |

## Project layout

```text
client/
  app/          Next.js routes and page views
  components/   Reusable UI views
  controllers/  Frontend API orchestration
  models/       Shared request constants and view-model data
  lib/          Cross-cutting API and authentication helpers
server/
  routes/       Express route definitions
  controllers/  HTTP request/response handlers
  services/     Business rules and workflow orchestration
  models/       Prisma data-access queries
  validators/   Zod request validation
  middleware/   Authentication and error handling
```

## Run locally

Prerequisites: Node.js 20+ and a PostgreSQL database (a Neon database is suitable).

1. Copy the root `.env.example` to `server/.env`. Set `DATABASE_URL` to your PostgreSQL connection string and replace `JWT_SECRET` with a long, unique secret.
2. Create `client/.env.local` with the API URL:

   ```env
   NEXT_PUBLIC_API_URL="http://localhost:4000/api"
   ```

3. In one terminal, install server dependencies, apply the database migration, seed the database, and start the API:

   ```powershell
   cd server
   npm install
   npm run prisma:generate
   npm run prisma:deploy
   npm run prisma:seed
   npm run dev
   ```

4. In another terminal, install and start the client:

   ```powershell
   cd client
   npm install
   npm run dev
   ```

5. Open `http://localhost:3000` and sign in with the seeded credentials:

   ```text
   Email:    agent@return-desk.local
   Password: FridoSDE@321
   ```

These are the defaults in `.env.example`. Override `SEED_AGENT_EMAIL` and `SEED_AGENT_PASSWORD` in `server/.env` before seeding to use different credentials. Do not use the sample password outside local development.

## API

All `/api/requests` endpoints require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | Sign in an agent |
| GET | `/api/requests` | Server-filtered, sorted, paginated list |
| POST | `/api/requests` | Create a request |
| GET | `/api/requests/:id` | Get one active request and its notes |
| PATCH | `/api/requests/:id` | Edit an undecided request |
| PATCH | `/api/requests/:id/status` | Apply a legal lifecycle transition |
| POST | `/api/requests/:id/notes` | Add an immutable note |
| DELETE | `/api/requests/:id` | Soft-delete an eligible request |

`GET /api/requests` supports `search`, `status`, `reason`, `sortBy`, `sortOrder`, `page`, and `pageSize`.

Errors share this shape:

```json
{
  "error": {
    "code": "INVALID_STATUS_TRANSITION",
    "message": "OPEN requests cannot move to COMPLETED."
  }
}
```

## Business-rule decisions

- Legal lifecycle: `OPEN → IN_REVIEW → APPROVED → COMPLETED` and `IN_REVIEW → REJECTED` only.
- A request needs a resolution at approval. Refunds need a positive amount; Replacement and Store Credit cannot store one.
- “Same item” is identified by the same customer email, order reference, and SKU. A PostgreSQL partial unique index and service validation prevent a duplicate live request.
- A soft-deleted Open request still counts as live. The brief defines live solely by status, not desk visibility.
- Decided means Approved, Rejected, or Completed. These records cannot have customer, order, or item fields edited, but can still receive notes.
- Removed requests return `404` to normal detail/note endpoints and stay in the database with `deleted_at` populated.

## Design choices

- The API is separate from the client so service-level rules are testable independently of UI controls.
- The frontend uses `.jsx` files for routes and React components. Plain `.js` files are limited to configuration and non-React helpers.
- Prisma runs the query that handles list filtering/sorting/paging; the client never loads all requests to filter locally.
- JWTs are stored locally for this intentionally simple assignment. A production version would prefer an HTTP-only cookie/session approach and add rate limiting and CSRF safeguards.

## Project status and next steps

- The Prisma migration, seed script, and API/client startup commands are configured. They were not run in the original workplace environment because Node.js/npm were unavailable, so verify them in a Node.js 20+ environment with a reachable PostgreSQL database before release.
- Automated tests are not included. API integration tests for business rules and browser tests for core flows would be valuable follow-up work.
- Deployment configuration and a deployed URL are not included. To publish the app, provision PostgreSQL (for example, Neon) and hosting for the API and client, configure the environment variables, and verify the deployed flows.
