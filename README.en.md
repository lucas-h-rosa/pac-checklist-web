# 📋 PAC Checklist Web

<p align="center">
  <a href="https://github.com/lucas-h-rosa/pac-checklist-web">
    <img src="https://img.shields.io/badge/GitHub-pac--checklist--web-181717?style=for-the-badge&logo=github">
  </a>
  <a href="https://www.linkedin.com/in/lucas-hochmann-rosa">
    <img src="https://img.shields.io/badge/LinkedIn-Lucas_Hochmann_Rosa-0A66C2?style=for-the-badge&logo=linkedin">
  </a>
  <a href="#-tech-stack">
    <img src="https://img.shields.io/badge/TypeScript-100%25-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
  </a>
  <a href="#-tech-stack">
    <img src="https://img.shields.io/badge/Vue-3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white">
  </a>
  <a href="#-tech-stack">
    <img src="https://img.shields.io/badge/PostgreSQL-18-4169E1?style=for-the-badge&logo=postgresql&logoColor=white">
  </a>
  <a href="#-license">
    <img src="https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge">
  </a>
</p>

<p align="center"><a href="README.md">🇧🇷 Português</a> · 🇺🇸 English</p>

> A system to register and run self-inspection checklists (PACs), built by
> **Lucas Hochmann Rosa** as a technical challenge for a Full Stack Developer
> hiring process.

<p align="center">
  <a href="https://pac-checklist-web.vercel.app">
    <img src="https://img.shields.io/badge/🚀_Open_the_app-pac--checklist--web.vercel.app-000000?style=for-the-badge">
  </a>
</p>

<p align="center">
  <sub>The backend runs on Render's free tier and "sleeps" when idle -<br>
  the first request can take up to ~1 minute to respond. Details in <a href="#-deploy">Deploy</a>.</sub>
</p>

---

## 📌 Overview

Register inspection items, build checklists from those items (with **Draft**/**Ready**
status), browse only the ready checklists with their details, and run a checklist by
marking each item as **Compliant**/**Non-compliant**.

---

## ✨ Key Features

- Register and list inspection items.
- Build checklists from already registered items, with Draft/Ready status.
- Card listing of ready checklists, with an individual detail view.
- Checklist execution: mark each item as Compliant/Non-compliant, with a summary on completion.
- Input validation (Zod) and a global error handler - no raw error ever reaches the frontend.
- Docker Compose with all three services, validated end to end.
- Automated tests (Vitest) on the services holding the most business rules.

---

## 🧭 Table of Contents

- [Architecture](#️-architecture)
- [Tech Stack](#-tech-stack)
- [Requirements](#️-requirements)
- [Environment Variables](#-environment-variables)
- [Usage](#️-usage)
- [Database](#️-database)
- [Folder structure](#️-folder-structure)
- [Technical decisions](#-technical-decisions)
- [Key Features implemented](#-key-features-implemented)
- [Future improvements](#-future-improvements)
- [Deploy](#-deploy)
- [Author](#‍-author)
- [License](#-license)

---

## 🏗️ Architecture

### Backend

Layered architecture, with a single responsibility per layer:

```text
request -> controller -> service -> repository -> PostgreSQL
```

- **`routes/`** - declares the endpoints and binds each one to a controller.
- **`controllers/`** - receives the request, validates the payload (Zod) and returns the response. No business rules here.
- **`services/`** - all business rules (e.g. checking that a checklist's items exist before creating the link).
- **`repositories/`** - the only point of database access, through `pg` with plain SQL.
- **`middlewares/errorHandler.ts`** - Fastify's global error handler (`setErrorHandler`). Any exception thrown in any layer passes through here before becoming an HTTP response; no raw error (stack trace, `pg` driver error, etc.) reaches the frontend.
- **`schemas/`** - input validation with Zod, with error messages in Portuguese.

Every response follows the same envelope:

```jsonc
// success
{ "success": true, "data": { } }

// error
{ "success": false, "message": "Clear message for the user", "error": "optional detail" }
```

### Frontend

```text
components/  -> reusable pieces (forms, tables, cards)
pages/       -> one page per route, orchestrates stores + components
layouts/     -> shared layout (navigation)
stores/      -> state (Pinia): lists, loading, error
services/    -> HTTP calls (Axios)
types/       -> types shared between layers (Item, Checklist, ApiResponse)
router/      -> routes (Vue Router)
```

Each page stays thin: it fetches data through a store, hands it to components, and the components emit events back (no API logic inside presentational components).

---

## 🧰 Tech Stack

**Backend:** Node.js, TypeScript, Fastify, `@fastify/cors`, `pg` (official PostgreSQL driver, plain SQL), PostgreSQL, Zod, dotenv, ESLint + Prettier, Vitest.

**Frontend:** Vue 3 (Composition API / `<script setup>`), Vite, TypeScript, Vue Router, Pinia, Axios, Tailwind CSS, ESLint + Prettier.

**Infra:** Docker, Docker Compose.

---

## ⚙️ Requirements

To run locally (without Docker):

- Node.js 20+ (developed with v24.18.0)
- npm 10+ (developed with v11.16.0)
- PostgreSQL 14+ (developed with PostgreSQL 18)

To run with Docker:

- Docker and Docker Compose (Docker Desktop on Windows/Mac, or Docker Engine + the Compose plugin on Linux)

---

## 🔐 Environment Variables

Never commit a real `.env` with credentials - only the `.env.example` files, which document every required variable.

**`backend/.env`** (copy from `backend/.env.example`):

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=pac
DB_USER=postgres
DB_PASSWORD=changeme
```

**`frontend/.env`** (copy from `frontend/.env.example`):

```env
VITE_API_URL=http://localhost:3000
```

**`.env`** at the root (copy from `.env.example`) - used only by `docker-compose.yml`, to configure the Postgres container and the exposed ports:

```env
DB_HOST=db
DB_PORT=5432
DB_NAME=pac
DB_USER=postgres
DB_PASSWORD=changeme

BACKEND_PORT=3000
FRONTEND_PORT=8080
VITE_API_URL=http://localhost:3000
```

---

## ▶️ Usage

### Locally (without Docker)

Assumes a PostgreSQL instance is already running (local or remote).

```bash
# 1. Backend
cd backend
cp .env.example .env      # adjust DB_USER/DB_PASSWORD/DB_NAME to match your Postgres
npm install
npm run db:setup          # creates the tables (see the Database section)
npm run dev                # http://localhost:3000

# 2. Frontend (in another terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

Open `http://localhost:5173`.

### With Docker

```bash
cp .env.example .env       # adjust the credentials if you want
docker compose up --build
```

This starts three services: `db` (PostgreSQL 18), `backend` (Fastify, port `BACKEND_PORT`, default 3000) and `frontend` (static build served by Nginx, port `FRONTEND_PORT`, default 8080).

Open `http://localhost:8080`.

The database schema is **not** applied automatically by `docker compose up` (to keep the behavior explicit and symmetrical with the local flow). Once `db` is healthy, run:

```bash
docker compose exec backend npm run db:setup:prod
```

> `db:setup:prod` runs the already compiled script, since the runtime image does not include `tsx` - a dev dependency used only by `db:setup` locally.

> **Port 5432 already in use?** If you already have a local PostgreSQL running (e.g. for the non-Docker flow), the `db` service fails to start. Set `DB_PORT` in the root `.env` to another port (e.g. `5433`) before `docker compose up` - it only changes the port exposed on the host; the internal `backend -> db` traffic still uses 5432, which is fixed in `docker-compose.yml`. **After editing `.env`, run `docker compose up -d` again** so the containers pick up the new value - editing the file alone does not affect an already created container.

---

## 🗄️ Database

The schema is versioned in [`backend/db/schema.sql`](backend/db/schema.sql) and applied through a Node script (`backend/scripts/db-setup.ts`, run with `npm run db:setup`) that reads the file and executes its contents against the database configured in `.env` - without requiring `psql` to be installed on the machine of whoever runs the project.

```bash
cd backend
npm run db:setup
```

If the tables already exist, the command fails with a clear message (e.g. `type "checklist_status" already exists`) instead of duplicating or corrupting data - it is safe to run only once per database.

To inspect manually with `psql`:

```bash
psql -U <user> -h localhost -d pac -c "\dt"
psql -U <user> -h localhost -d pac -c "\dT+ checklist_status"
```

### Model

```text
items
  id            SERIAL PK
  description   TEXT NOT NULL
  created_at    TIMESTAMPTZ

checklists
  id            SERIAL PK
  name          TEXT NOT NULL
  description   TEXT (nullable)
  status        checklist_status ('DRAFT' | 'READY'), default 'DRAFT'
  created_at    TIMESTAMPTZ

checklist_items (N:N)
  checklist_id  INTEGER FK -> checklists(id) ON DELETE CASCADE
  item_id       INTEGER FK -> items(id)
  PK (checklist_id, item_id)

checklist_item_executions
  checklist_id  INTEGER \
  item_id       INTEGER  } composite FK -> checklist_items(checklist_id, item_id) ON DELETE CASCADE
  result        execution_result ('CONFORME' | 'NAO_CONFORME')
  executed_at   TIMESTAMPTZ
  PK (checklist_id, item_id)  -- stores the current result, not a history
```

---

## 🗂️ Folder structure

```text
pac-checklist-web/
├── backend/
│   ├── db/
│   │   └── schema.sql
│   ├── scripts/
│   │   └── db-setup.ts
│   ├── src/
│   │   ├── config/         # pg connection pool, environment variables (validated with Zod)
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── schemas/        # Zod validation
│   │   ├── services/
│   │   ├── types/
│   │   └── index.ts
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── router/
│   │   ├── services/       # Axios calls
│   │   ├── stores/         # Pinia
│   │   └── types/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## 🧠 Technical decisions

**Why `pg` (plain SQL) instead of an ORM?** The challenge scope is small (3 tables, one N:N relationship) and the model is stable - an ORM (Prisma, TypeORM, etc.) would add an abstraction layer, code generation and a setup curve that does not pay off at this size. Plain SQL with `pg` keeps exactly the queries that hit the database visible in the repositories, which also makes it easier to explain and justify any modeling decision in an interview. The trade-off: in a larger project, with a more volatile schema or multiple developers, an ORM with versioned migrations would probably pay off.

**Why `controller -> service -> repository` layers?** It separates three responsibilities that change for different reasons: the HTTP shape (controller), the business rule (service - e.g. "every `itemId` of a checklist must exist"), and data access (repository). This allows, for instance, changing the validation format without touching business rules, or changing the SQL query without touching the controller. It also makes explicit, by the project's own convention, that **business rules never go in a controller**.

**Why a global error handler (`setErrorHandler`) instead of try/catch in every route?** It guarantees the error response always has the same shape (`{ success, message, error }`) regardless of where the exception was thrown - controller, service, repository or Fastify itself (e.g. malformed JSON). It is also the single place that decides what is safe to expose to the client: validation errors (Zod) and business errors (`AppError`) become specific messages; any unexpected error becomes a generic 500 message, and the real error is only logged on the server.

**Why Zod on the backend and, implicitly, in the frontend types' shape?** Zod validates at runtime (essential on the backend, since the payload comes from outside and the declared type cannot be trusted) and also generates the TypeScript type from the schema (`z.infer`), avoiding declaring the same shape twice. On the frontend, the types in `types/` mirror the API response 1:1 (including `created_at` in `snake_case`), avoiding a mapping layer that adds no value at this project size.

**Why Pinia "setup stores" (Composition API) instead of "options stores"?** It keeps the same style used in components (`<script setup>`), with state (`ref`) and actions as plain functions - easier to read and to test in isolation than the object syntax of options stores.

**Why Tailwind instead of CSS modules / styled components?** For a project this size, utility classes avoid the overhead of naming and maintaining separate CSS files per component, keeping the styling visible next to the template.

---

## ✅ Key Features implemented

### Done

- Register and list inspection items.
- Checklist registration with a name, optional description, status (Draft/Ready) and selection of already registered items.
- Listing of all checklists and of only the ready ones, with the item count on each card.
- Checklist detail, with its linked items.
- Checklist execution: mark each item as Compliant or Non-compliant, with a summary on completion. Only available for ready checklists, and the answers stay saved even after reloading the page.
- Input validation on every write endpoint, with field-specific messages, and a global error handler - no raw database or framework error reaches the frontend.
- Complete frontend (Dashboard, items, checklist registration, available checklists and detail) consuming the real API, with loading and error states handled.
- Docker Compose with all three services, tested end to end.
- Automated tests (Vitest) on the services with the most relevant business rules.

---

## 🔭 Future improvements

- Authentication and per-user access control.
- Editing and deleting items and checklists.
- Custom ordering of items within a checklist.
- Dashboard with reports and execution indicators.
- Change history and auditing.
- Pagination on the item and checklist listings.
- Richer visual feedback on the frontend (toasts instead of inline text).

---

## 🌐 Deploy

The application is published and working:

| | URL |
| --- | --- |
| **Application (frontend)** | <https://pac-checklist-web.vercel.app> |
| **API (backend)** | <https://pac-checklist-web.onrender.com> |

> ⏱️ **The first access can be slow.** The backend runs on Render's free tier, which suspends the instance after a period of inactivity. The first request "wakes up" the service and can take 30 to 60 seconds - later ones respond normally. If the listing shows up empty or with an error right away, wait a few seconds and reload.

To quickly check that the API is up: <https://pac-checklist-web.onrender.com/health>

### How each part was published

- **Database - [Neon](https://neon.tech)** (serverless Postgres, persistent free tier). The schema was applied with `npm run db:setup`, pointing the `DB_*` variables to the Neon instance. Since Neon requires TLS, there is a `DB_SSL=true` variable (see `backend/.env.example`); on local Postgres or Docker it stays `false`. There is no public URL for a database - access is only through a connection string, which is why it is not in the repository.
- **Backend - [Render](https://render.com)** (free tier). Root directory `backend`, build command `npm install && npm run build`, start command `npm run start`, and the environment variables as in `backend/.env.example` (including `DB_SSL=true`). The port needs no configuration: Render injects `PORT` and the application honors it.
- **Frontend - [Vercel](https://vercel.com)**. Root directory `frontend`, with `VITE_API_URL` pointing to the Render URL. Note: Vite embeds this variable in the bundle at build time, so changing it requires a new deploy for the value to take effect. The `frontend/vercel.json` file redirects every route to `index.html` - without it, opening or reloading an internal URL (e.g. `/checklists/1`) would return 404, since routing is done on the client. It is the equivalent of the `try_files` in the `nginx.conf` used in Docker.

---


**Credits:** Pac-Man icon by [Icons8](https://icons8.com).

---

## 👨‍💻 Author

**Lucas Hochmann Rosa**

- Repository: <https://github.com/lucas-h-rosa/pac-checklist-web>
- GitHub: <https://github.com/lucas-h-rosa>
- LinkedIn: <https://www.linkedin.com/in/lucas-hochmann-rosa>
- Email: contato.lucashrosa@gmail.com

---

## 📄 License

Licensed under [MIT](LICENSE). Free use, modification and distribution, as long as the copyright notice is kept.

---
