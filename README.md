# ToDo List App

A full-stack ToDo application built with **Node.js + TypeScript + Prisma + Express** (server) and **React + TypeScript + Vite** (client).  
It includes JWT authentication with refresh tokens, secure cookies, and a modern frontend UI (https://roadmap.sh/projects/todo-list-api).

---

## 📂 Project Structure

```
ToDoListApp/
│
├── server/                 # Backend API
│   ├── src/
│   │   ├── app.ts          # Express app setup
│   │   ├── index.ts        # Server entrypoint
│   │   ├── controllers/    # Business logic for routes
│   │   ├── routes/         # Express routers
│   │   ├── middlewares/    # Auth & error handling
│   │   └── utils/          # Helpers (jwt, security, validators)
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   ├── package.json
│   └── tsconfig.json
│
├── client/                 # Frontend React UI
│   ├── src/
│   │   ├── App.tsx         # Route definitions
│   │   ├── main.tsx        # App bootstrap
│   │   ├── store/          # AuthProvider (global auth state)
│   │   ├── lib/            # API & auth helpers (Axios)
│   │   ├── pages/          # Login, Register, Todos pages
│   │   ├── components/     # UI components (TodoItem, TodoForm, etc.)
│   │   └── routes/         # ProtectedRoute wrapper
│   ├── index.html
│   ├── package.json
│   └── tsconfig.json
│
└── README.md               # This file
```

---

## ⚙️ Backend (server)

### Features
- User registration & login with hashed passwords (bcrypt)
- JWT access tokens (short-lived)
- Refresh tokens (httpOnly cookie + rotation + hashed storage in DB)
- ToDo CRUD API scoped to the authenticated user
- Input validation with Zod
- Error handling middleware
- Prisma ORM with PostgreSQL

### Setup

```bash
cd server
npm install
```

Create `.env`:

```
PORT=3000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todos?schema=public"

ACCESS_TOKEN_SECRET=change_me_access
REFRESH_TOKEN_SECRET=change_me_refresh
ACCESS_TOKEN_TTL="15m"
REFRESH_TOKEN_TTL="7d"

COOKIE_SECURE=false
COOKIE_DOMAIN=localhost
```

Run migrations & generate client:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

(Optional) Seed DB:
```bash
npm run seed
```

Start dev server:
```bash
npm run dev
```

---

## 🎨 Frontend (client)

### Features
- React + Vite + TypeScript
- React Router for navigation
- Global auth context (AuthProvider)
- Axios with interceptors (auto-injects access token, refreshes on 401)
- Modern UI with dark theme
- ToDo list with create, update, delete, toggle, pagination, filtering

### Setup

```bash
cd client
npm install
```

Create `.env`:
```
VITE_API_URL=http://localhost:3000
```

Run dev server:
```bash
npm run dev
```
App runs at [http://localhost:5173](http://localhost:5173).

---

## 🔑 Auth Flow

1. **Login/Register**
   - Server sets a refresh token in httpOnly cookie + returns an access token in JSON.
   - Client stores access token in memory + saves user in context.

2. **Protected requests**
   - Client sends `Authorization: Bearer <accessToken>` header.
   - If access token expired → Axios interceptor calls `/auth/refresh` with the cookie, gets a new access token, retries the request.

3. **Logout**
   - Server revokes refresh token + clears cookies.
   - Client clears access token & user from memory.

---

## 📚 API Endpoints

### Auth
- `POST /auth/register { email, password }`
- `POST /auth/login { email, password }`
- `POST /auth/refresh` (uses cookie)
- `POST /auth/logout`
- `GET /auth/me` (needs `Authorization`)

### Todos (all protected)
- `GET /todos?page=&limit=&q=&status=&sortBy=&order=`
- `GET /todos/:id`
- `POST /todos { title, description?, priority?, dueAt? }`
- `PATCH /todos/:id { ...fields }`
- `PATCH /todos/:id/toggle`
- `DELETE /todos/:id`

---

## 🧪 Testing (server)

```bash
cd server
npm test
```

Uses Jest + Supertest with a test database.

---

## 🚀 Running both together

1. Start **Postgres** locally (`todos` database).
2. Run `npm run dev` in `server/`.
3. Run `npm run dev` in `client/`.
4. Visit `http://localhost:5173`.

---

## ✅ Roadmap / Ideas
- Swagger/OpenAPI docs for API
- Password reset flow
- Optimistic UI updates in frontend
- Docker setup for DB + app
- CI pipeline with tests

---

## 📝 License
MIT — free to use and adapt.
