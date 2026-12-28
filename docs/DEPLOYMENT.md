# GradFund — Production Deployment Guide

This guide covers everything required to deploy GradFund (React + Vite frontend, FastAPI backend, PostgreSQL database, and Google Gemini AI Coach) to production safely.

---

## 1. Architecture Overview

- **Frontend:** Static SPA built with Vite (`frontend/dist/`), configured at build time via `VITE_API_BASE_URL`.
- **Backend:** FastAPI ASGI service (`backend/main.py`) served via `uvicorn`, connecting to PostgreSQL via SQLAlchemy + `psycopg` 3 and running non-destructive migrations via Alembic.
- **Database:** PostgreSQL 15+ (managed service such as Neon, Supabase, Render PostgreSQL, Railway, or Amazon RDS).
- **Health Check:** `GET /health` verifies live API availability and executes `SELECT 1` against PostgreSQL.

---

## 2. Provision PostgreSQL

1. Create a managed PostgreSQL database (e.g., Neon, Supabase, Render Postgres, or RDS).
2. Obtain the connection string and ensure it uses the SQLAlchemy `psycopg` 3 dialect prefix:
   ```
   postgresql+psycopg://<USER>:<PASSWORD>@<HOST>:5432/<DATABASE>?sslmode=require
   ```
3. Keep database credentials strictly in your hosting provider's secret manager — **never commit `.env` files or credentials to Git**.

---

## 3. Environment Variable Configuration

### Backend (`backend/.env.example`)

| Variable | Required | Description | Example |
|---|---|---|---|
| `ENVIRONMENT` | Yes | Set to `production` to enforce strict secret checks | `production` |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`postgresql+psycopg://...`) | `postgresql+psycopg://user:pass@host:5432/gradfund?sslmode=require` |
| `JWT_SECRET_KEY` | Yes | Long random signing secret (app refuses to boot in production if unset) | Generate via `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `JWT_ALGORITHM` | No | JWT signing algorithm (default `HS256`) | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | Token lifetime in minutes (default `60`) | `60` |
| `CORS_ORIGINS` | Yes | Comma-separated list of allowed frontend origins (no trailing slashes) | `https://app.gradfund.example.com` |
| `GEMINI_API_KEY` | Yes (for AI Coach) | Google Gemini API key | `AIza...` |
| `GEMINI_MODEL` | No | Gemini model name (default `gemini-3.6-flash`) | `gemini-3.6-flash` |

### Frontend (`frontend/.env.example`)

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_API_BASE_URL` | Yes | Public HTTPS URL of the deployed FastAPI backend (no trailing slash) | `https://api.gradfund.example.com` |

> **Important:** Vite embeds `VITE_*` variables at **build time**. Never place database credentials, JWT secrets, or `GEMINI_API_KEY` in frontend environment variables.

---

## 4. Database Migrations (Non-Destructive)

GradFund uses **Alembic** (`backend/alembic/`) for schema evolution without dropping tables or deleting existing records.

1. Ensure `DATABASE_URL` is configured in the environment.
2. Run initial table verification and apply all pending migrations:
   ```bash
   cd backend
   python -c "from app.database.init_db import init_db; init_db()"
   alembic upgrade head
   ```
3. Verify the applied revision:
   ```bash
   alembic current
   ```

> **Note:** On existing production databases, `0001_add_performance_indexes` inspects existing indexes before creating any missing ones, ensuring safe idempotent execution.

---

## 5. Backend Deployment

### Option A: Platform-as-a-Service (Render / Railway / Fly.io)

- **Root Directory:** `backend`
- **Build Command:**
  ```bash
  pip install --no-cache-dir -r requirements.txt
  ```
- **Pre-Deploy / Release Command:**
  ```bash
  alembic upgrade head
  ```
- **Start Command:**
  ```bash
  uvicorn main:app --host 0.0.0.0 --port $PORT --workers 2
  ```
- **Health Check Path:** `/health`

### Option B: Docker (`docker/backend.Dockerfile`)

```bash
docker build -f docker/backend.Dockerfile -t gradfund-backend .
docker run -p 8000:8000 --env-file backend/.env gradfund-backend
```

---

## 6. Frontend Deployment

### Option A: Vercel / Netlify / Cloudflare Pages

- **Root Directory:** `frontend`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** Set `VITE_API_BASE_URL=https://api.your-domain.com`
- **SPA Rewrite Rule:** Route all non-file paths (`/*`) to `/index.html` with HTTP `200` so React Router deep links (`/dashboard`, `/expenses`, `/analytics`, `/reports`, `/ai`) load properly on refresh.

### Option B: Docker + Nginx (`docker/frontend.Dockerfile`)

```bash
docker build \
  -f docker/frontend.Dockerfile \
  --build-arg VITE_API_BASE_URL=https://api.your-domain.com \
  -t gradfund-frontend .
docker run -p 8080:80 gradfund-frontend
```

---

## 7. Full-Stack Docker Compose (Self-Hosted)

```bash
cd docker
POSTGRES_PASSWORD="strong-db-password" \
JWT_SECRET_KEY="$(python -c 'import secrets; print(secrets.token_urlsafe(48))')" \
GEMINI_API_KEY="your-gemini-key" \
CORS_ORIGINS="http://localhost:8080" \
VITE_API_BASE_URL="http://localhost:8000" \
docker compose up --build -d
```

---

## 8. CORS Configuration Checklist

1. Set `CORS_ORIGINS` on the backend to the exact protocol + domain (+ port if non-standard) of the deployed frontend (e.g., `https://gradfund.vercel.app`).
2. Do **not** include trailing slashes (`https://gradfund.vercel.app/`, not valid in CORS origin matching).
3. If serving multiple domains (e.g., staging + production), separate them with commas:
   ```
   CORS_ORIGINS=https://gradfund.example.com,https://staging.gradfund.example.com
   ```

---

## 9. Post-Deployment Verification Checklist

Run these checks against your deployed URLs before announcing production readiness:

1. **Health Check:** `GET https://<api-domain>/health` returns `200 OK` with `{"status":"ok","database":"connected"}`.
2. **HTTPS & CORS:** Open the deployed frontend URL and verify zero CORS or mixed-content errors in DevTools Console.
3. **Registration & ₹0 Budget Init:** Register a new account, sign in, and confirm the Dashboard loads cleanly with a `₹0` monthly budget (`Budget Not Set`).
4. **Core CRUD:** Configure a monthly budget, add an income entry, add an expense (including `Health`), edit and delete a transaction, and verify Dashboard metrics update immediately.
5. **Analytics & Reports:** Visit `/analytics` and `/reports`, switch months, and export a CSV report.
6. **AI Financial Coach:** Visit `/ai`, confirm initial advice loads, click a suggested question, and verify Markdown rendering.
7. **Session Security:** Clear or invalidate token and confirm protected routes redirect to `/login`.
