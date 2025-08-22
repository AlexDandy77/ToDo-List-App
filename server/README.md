# Todo List API (Server)

A clean Express + Prisma + PostgreSQL implementation for the [roadmap.sh Todo List API](https://roadmap.sh/projects/todo-list-api).

## Tech

- **Node.js + TypeScript**
- **Express** for HTTP
- **Prisma** as ORM
- **PostgreSQL** database
- **Zod** for validation
- **Pino** for logging
- **Docker Compose** for local DB (optional)

## Quick Start

```bash
# 1) Go to server folder
cd todo-server

# 2) Install dependencies
npm install

# 3) Copy env
cp .env.example .env

# 4) Start Postgres (Docker) OR set DATABASE_URL to your local Postgres
docker compose up -d

# 5) Generate Prisma client & run migrations
npx prisma generate
npx prisma migrate dev --name init

# 6) (Optional) Seed database
npm run seed

# 7) Start dev server
npm run dev
```

Server runs at `http://localhost:${PORT:-3000}` (PORT from `.env`).

### Endpoints

- `GET /health` — basic healthcheck
- `GET /todos` — list with filters & pagination
  - Query: `page=1&limit=10&q=search&status=all|active|completed&sortBy=createdAt|dueAt|priority&order=asc|desc`
- `GET /todos/:id` — get one
- `POST /todos` — create
  ```json
  {
    "title": "Write docs",
    "description": "Document endpoints",
    "priority": "HIGH",
    "dueAt": "2025-09-01T00:00:00.000Z"
  }
  ```
- `PATCH /todos/:id` — partial update
- `PATCH /todos/:id/toggle` — flip `isCompleted`
- `DELETE /todos/:id` — delete

### Useful Commands

```bash
# Prisma Studio (DB browser)
npx prisma studio

# Build and run (production-like)
npm run build && npm start
```

## Manual Postgres (No Docker)

1. Install PostgreSQL 16+
2. Create DB:
   ```sql
   CREATE DATABASE todos;
   ```
3. Set `DATABASE_URL` in `.env`, e.g.:
   ```
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todos?schema=public"
   ```
4. Run migration + seed as shown above.

## Project Structure

```
todo-server/
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.ts
├─ src/
│  ├─ controllers/
│  │  └─ todoController.ts
│  ├─ lib/
│  │  └─ prisma.ts
│  ├─ middlewares/
│  │  └─ errorMiddleware.ts
│  ├─ routes/
│  │  └─ todoRoutes.ts
│  ├─ utils/
│  │  └─ validators.ts
│  ├─ app.ts
│  └─ index.ts
├─ .env.example
├─ docker-compose.yml
├─ package.json
├─ tsconfig.json
└─ README.md
```

## Notes

- Validation errors return HTTP 400 with details.
- Prisma "record not found" errors return HTTP 404.
- Logging via `pino-http` to stdout.
- CORS enabled (tweak as needed).
```
