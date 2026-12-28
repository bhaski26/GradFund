# GradFund — Complete Project Audit

> **Audit Date:** 2026-12-28
> **Repository Branch:** `main` (clean working tree at `d0e509b`)
> **Scope:** Full-stack inspection of `backend/`, `frontend/`, database layer, AI integration, security posture, test coverage, and deployment readiness.

---

## 1. Existing Architecture

GradFund is a two-tier web application with a modular FastAPI backend and a React + TypeScript + Vite frontend.

### Backend (`backend/`)
- **Entrypoint:** `backend/main.py` registers 9 routers (`user`, `auth`, `expenses`, `budget`, `income`, `dashboard`, `insights`, `analytics`, `ai`) and attaches CORS middleware.
- **Database Layer (`app/database/`):** SQLAlchemy 2.0 ORM backed by PostgreSQL (`DATABASE_URL` via `psycopg` 3). `app/database/init_db.py` calls `Base.metadata.create_all(bind=engine)` at module import time.
- **Models (`app/models/`):**
  - `User` (`users`)
  - `Income` (`incomes`)
  - `Expense` (`expenses`)
  - `Budget` (`budgets`) — includes `UniqueConstraint("user_id", "month", "year", name="uq_budget_user_month_year")`
- **Services (`app/services/`):**
  - `financial_metrics_service.py`: Financial Health Score V2 (40% Savings Health, 35% Budget Discipline, 25% Financial Margin) plus savings rate and budget usage helpers.
  - `analytics_service.py`, `insights_service.py`, `spending_analysis_service.py`: aggregations and insight text generators.
  - `financial_context_service.py`, `ai_service.py`, `prompt_builder.py`, `llm_service.py`, `chat_memory_service.py`: AI Financial Coach pipeline powered by Google Gemini (`google-genai`).
- **Auth (`app/core/security.py`, `app/utils/security.py`):** OAuth2 password bearer JWT (`HS256`, 60-minute expiry) and `passlib` bcrypt password hashing.

### Frontend (`frontend/`)
- **Build & Tooling:** React 19, TypeScript 6, Vite 8, Tailwind CSS v4, shadcn/ui primitives, Lucide icons, React Hook Form + Zod v4, Axios, `react-markdown`, `sonner`.
- **Routing (`src/routes/AppRouter.tsx`):** `/login`, `/register`, `/dashboard`, `/income`, `/expenses`, `/budget`, `/ai`.
- **State & Data Layer:** `AuthContext` (JWT stored in `localStorage`), Axios client (`src/services/api.ts`), domain services (`auth`, `dashboard`, `income`, `expenses`, `budget`, `ai`), and custom hooks (`useLogin`, `useRegister`, `useDashboard`, `useIncome`, `useExpenses`, `useBudget`, `useAI`).
- **Shared Layout (`src/components/layout/`):** `DashboardLayout`, `Sidebar`, `Navbar`, `ProfileDropdown`, `NotificationBell`.

---

## 2. Completed Modules

- **Core Authentication API (`/auth/register`, `/auth/login`, `/auth/me`):** Password hashing with bcrypt, duplicate email rejection, JWT token generation/verification, and automatic ₹0 current-month budget initialization on register and login.
- **Income CRUD (`/income/`):** Full create, list, update, delete with per-user scoping and duplicate `(user_id, source, month, year)` guard (409).
- **Expense CRUD (`/expenses/`):** Full create, list, update, delete, month/year query filtering (`apply_date_filter`), `/expenses/summary`, and `/expenses/category-summary`, all scoped by `current_user.id`.
- **Budget CRUD (`/budget/`):** Full create, list, update, delete with per-user scoping and uniqueness enforcement on `(user_id, month, year)`.
- **Dashboard API (`/dashboard/`):** Current-month metrics (monthly limit, income, expenses, remaining budget, net savings, savings rate, usage percentage, Financial Health Score V2, budget status, message) with automatic ₹0 budget safeguard.
- **Financial Health Score V2 (`financial_metrics_service.py`):** Continuous scoring formula properly implemented (40% savings, 35% budget discipline, 25% margin).
- **AI Financial Coach Backend (`/ai/advice`, `/ai/chat`):** Transaction-aware prompt builder, current-month financial context builder, and Gemini LLM integration.

---

## 3. Partially Completed Modules

- **Dashboard UI (`src/pages/Dashboard.tsx`):** Displays 4 metric cards, budget progress, savings rate, and AI insight card, but `ExpenseChart.tsx`, `RecentTransactions.tsx`, and `BudgetCard.tsx` are empty 0-byte files. Does not show category breakdown, recent transactions, or clear onboarding guidance for new ₹0-budget users.
- **Analytics Backend (`/analytics/*`):** Endpoints exist (`/monthly-summary`, `/category-breakdown`, `/monthly-trends`) but lack frontend pages/services and have major logic gaps (see Section 5).
- **Insights Backend (`/insights/`):** Endpoint exists but is not wired to the frontend and crashes when a user has zero expenses.
- **Shared Layout (`Navbar`, `Sidebar`, `ProfileDropdown`, `NotificationBell`):** Layout shell exists, but `Navbar` hardcodes `"Dashboard"` on every route, `NotificationBell` is a non-functional placeholder with a static red dot, and `ProfileDropdown` has non-functional `Profile`/`Settings` menu items and doesn't display the real user's name from `/auth/me`.
- **AI Coach Frontend (`src/pages/AIChat.tsx`):** Core chat UI works, but auto-loading initial advice immediately hides the welcome screen / suggested questions, and the chat container height is not constrained to the viewport.

---

## 4. Missing Functionality

1. **Frontend Route Protection:** `AppRouter.tsx` has no `ProtectedRoute` or `PublicOnlyRoute` wrapper; unauthenticated users can open `/dashboard`, `/income`, `/expenses`, `/budget`, `/ai` directly.
2. **Automatic 401 Session Handling:** `src/services/api.ts` has no Axios response interceptor to handle expired/invalid JWTs (401) by clearing auth state and redirecting to `/login`.
3. **Authenticated User Profile Loading:** `AuthContext` never calls `/auth/me`; it relies on `localStorage.getItem("user_email")` instead of server-verified user identity.
4. **Transaction Search, Filtering, Sorting & Pagination:** Income and Expenses tables lack search, category filtering, sorting, and pagination.
5. **Financial Analytics Page:** No frontend analytics view showing multi-month income vs. expenses trends, savings trends, category distribution, or budget utilization trends.
6. **Financial Reports & CSV Export:** No reports page or CSV export functionality for monthly financial summaries, transactions, category breakdowns, or budget performance.
7. **Toast Notifications:** `sonner` is installed and `src/components/ui/sonner.tsx` exists, but `<Toaster />` is never mounted and CRUD operations give no success notifications.
8. **Budget Delete Confirmation Dialog:** Deleting a budget executes immediately without confirmation.
9. **Health-Check Endpoint:** Backend lacks a `/health` endpoint (with database connectivity check) for production readiness.
10. **Automated Test Suite:** Zero pytest/unittest backend tests (only a broken manual script `backend/test_prompt.py`) and zero frontend tests.
11. **Environment & Deployment Artifacts:** Missing `.env.example` (backend and frontend), Alembic migration setup, Docker/production configs, `docs/DEPLOYMENT.md`, and `docs/USER_GUIDE.md`.

---

## 5. Broken Functionality

1. **Frontend Production Build Fails (`npm run build`):**
   - `frontend/src/components/ai/AIInput.tsx:2`: `import { FormEvent, useState } from "react"` fails `tsc -b` with `TS1484` because `verbatimModuleSyntax` requires `type FormEvent`.
2. **Health Expense Category Mismatch (HTTP 422):**
   - `frontend/src/components/expenses/ExpenseForm.tsx:164` submits `value="HEALTHCARE"`, whereas `backend/app/constants/expense_categories.py:10` defines `ExpenseCategory.HEALTH = "HEALTH"`. Creating or editing a Health expense fails validation.
3. **Cross-User AI Chat Memory Leak (CRITICAL):**
   - `backend/app/services/chat_memory_service.py` stores `conversation_history = []` as a single process-wide list shared across ALL authenticated users. User B's AI prompt receives User A's chat messages!
4. **Insights Endpoint Crashes for Users Without Expenses (HTTP 500):**
   - `backend/app/api/insights.py:128-153` passes `highest_category` (which is `None` when no current-month expenses exist) directly to `generate_spending_insight` and `generate_recommendation_insight`, causing `AttributeError: 'NoneType' object has no attribute 'category'`.
   - Also sums all-time income/expenses and picks an arbitrary `Budget.first()` instead of the current month.
5. **Analytics Endpoints Return Incorrect Data:**
   - `backend/app/api/analytics.py`: `/monthly-summary` sums all-time income/expenses instead of the requested/current month; `/monthly-trends` returns only 1 data point using all-time sums instead of actual historical monthly series; `/category-breakdown` lacks month/year filtering; duplicate imports exist on lines 14–42.
6. **Zero-Budget Status Bug in AI Financial Context:**
   - `backend/app/services/financial_context_service.py:138` checks `if not budget:` instead of `if not budget or budget.monthly_limit <= 0:`. Because every new user has an auto-initialized ₹0 budget row, the AI context falsely reports `"Within Budget"` instead of `"Budget Not Set"`.
7. **SQLAlchemy Relationship Mismatch on `User.budget`:**
   - `backend/app/models/user.py:55-60` defines `budget = relationship("Budget", back_populates="user", uselist=False, ...)` despite users having multiple monthly budgets. Should be a one-to-many relationship (`budgets`, `uselist=True`).
8. **Qualitative Health-Score Labels Shown in UI:**
   - `DashboardHeader.tsx` renders `{financialStatus}` (`Excellent` / `Good` / `Warning` / `Critical`) as the main hero heading, and `SavingsRateCard.tsx` displays `Status: {financialStatus}`, violating the product decision to display the numerical health score without qualitative labels.
9. **Dashboard Health Score Displayed as Percentage & Progress Bar Overflow:**
   - `Dashboard.tsx:99` displays `${data.health_score}%` instead of a `/100` score.
   - `BudgetProgress.tsx:82` sets `width: ${usagePercentage}%` without clamping to `100%` (overflows when over budget), and `SavingsRateCard.tsx:58` does not clamp negative savings rates to `0%`.
10. **Non-Functional "View Full Analysis" Button:**
    - `AIInsightCard.tsx:64-78` renders a button with no `onClick` handler.
11. **Form State Reset on API Error:**
    - `useIncome.ts` and `useExpenses.ts` swallow API errors without rethrowing, so `IncomeForm.tsx` and `ExpenseForm.tsx` reset user inputs even when submission fails (e.g., duplicate 409).
12. **Missing Backend Dependencies in `requirements.txt`:**
    - `google-genai`, `python-multipart`, and `httpx` are installed in `venv` but omitted from `backend/requirements.txt`.
13. **Broken `backend/test_prompt.py`:**
    - Missing required fields (`monthly_limit`, `budget_usage`) and missing positional args (`highest_category`, `category_percentage`).
14. **Pydantic Schema Bugs:**
    - `ExpenseCreate` / `ExpenseUpdate` do not enforce `amount > 0` (`Field(gt=0)`).
    - `UserResponse` is missing `from_attributes = True` (it was mistakenly placed on `UserLogin`).
    - `BudgetCreate` allows `monthly_limit > 0` only, while `Income` / `Budget` do not validate month names or reasonable year bounds.
15. **HTML Page Title:**
    - `frontend/index.html` still has `<title>frontend</title>`.

---

## 6. Security Concerns

1. **Hardcoded JWT Secret Key (CRITICAL):** `backend/app/core/security.py:9` hardcodes `SECRET_KEY = "your-super-secret-gradfund-key"`. Must be loaded from environment variables (`JWT_SECRET_KEY` / `SECRET_KEY`) with a secure warning/enforcement in production.
2. **Cross-User AI Chat History Leakage (CRITICAL):** Global `conversation_history` list in `chat_memory_service.py` leaks conversations across users. Must be strictly keyed by `user_id`.
3. **Unauthenticated Placeholder Endpoint:** `backend/app/api/user.py` exposes `GET /users/` without authentication (stub endpoint).
4. **Hardcoded CORS Origins:** `backend/main.py` hardcodes `localhost:5173` and `127.0.0.1:5173` instead of reading `CORS_ORIGINS` from environment variables.
5. **Hardcoded Frontend API Base URL:** `frontend/src/services/api.ts` hardcodes `"http://127.0.0.1:8000"` instead of reading `import.meta.env.VITE_API_BASE_URL`.
6. **Debug Logging of Sensitive Info:** `frontend/src/hooks/useLogin.ts` calls `console.log("Email:", ...)` and `console.log("Stored:", ...)`.
7. **Weak Password Validation on Backend:** `UserCreate` schema accepts any string (even empty or 1-char passwords) instead of enforcing minimum length server-side (`min_length=8`), and `email` is not normalized (case-sensitivity can permit duplicate registrations like `User@x.com` vs `user@x.com`).
8. **Missing `.env.example` & Potential Secret Misconfiguration:** No `.env.example` exists for backend or frontend. `.gitignore` already ignores `.env` and `.env.*` (good — we must ensure `.env.example` is explicitly allowed with `!.env.example` in `.gitignore`).
9. **LLM Error Leakage:** `llm_service.py` returns raw `f"Gemini Error: {str(e)}"` directly to the client; should log internally and return a safe user-friendly error message without exposing internal keys or stack details.

---

## 7. UI/UX Issues

- **Navbar Title Always Says "Dashboard":** Regardless of active route (`/income`, `/expenses`, `/budget`, `/ai`).
- **Mobile Navigation Overlap:** Fixed mobile hamburger button (`fixed top-4 left-4`) overlaps navbar title on small viewports, and mobile sidebar does not close on route click.
- **Inconsistent Currency Formatting:** `Dashboard.tsx` and `BudgetProgress.tsx` use `toLocaleString()` (US formatting) while `IncomeTable`, `ExpenseTable`, and `BudgetTable` use `en-IN` inline formatting, and `src/utils/formatCurrency.ts` is unused!
- **Inconsistent Visual Hierarchy:** Overly large rounded-3xl cards with hover scale/translate bounce animations (`hover:-translate-y-1 hover:scale-[1.01]`), raw emojis (`👋`, `🤖`, `👤`, `💰`), inconsistent form container styling (IncomeForm has `rounded-3xl shadow-xl`, ExpenseForm & BudgetForm have no card wrapper at all!).
- **No Onboarding State for New Users:** New users with ₹0 budget, ₹0 income, and ₹0 expenses see zeros and `"Critical"` without a clear getting-started checklist.
- **Horizontal Overflow Risk:** `IncomeTable` lacks `overflow-x-auto`.
- **Dead Empty Component Files:** `BudgetCard.tsx`, `ExpenseChart.tsx`, `RecentTransactions.tsx`, `IncomeCard.tsx`, `LoginFooter.tsx`, `LoginHeader.tsx`, `PasswordInput.tsx`, `authService.ts`.
- **Oxlint Warnings:** 5 lint warnings (`exhaustive-deps` in `AIChat.tsx` & `useExpenses.ts`, fast-refresh warnings).

---

## 8. Database Issues

- **Floating-Point Precision:** `Income.amount`, `Expense.amount`, and `Budget.monthly_limit` use SQLAlchemy `Float`. While we should avoid destructive table drops or breaking existing PostgreSQL data, we should use safe `Numeric(12, 2)` / `Decimal`-safe rounding in calculations and provide non-destructive Alembic migrations for schema evolution.
- **Missing Indexes on Foreign Keys & Filter Columns:** `user_id` on `incomes`, `expenses`, and `budgets`, plus `expense_date` on `expenses`, lack explicit indexes (hurts per-user query performance at scale).
- **Missing `ON DELETE CASCADE` at DB Level:** Foreign keys (`ForeignKey("users.id")`) rely only on ORM cascade, not DB `ondelete="CASCADE"`.
- **`User.budget` `uselist=False` Bug:** Should be `budgets` (one-to-many) with `back_populates="budgets"` or compatible attribute.
- **Import-Time Table Creation:** `backend/main.py` runs `from app.database.init_db import *`, executing `Base.metadata.create_all` during module import (blocks tests and tooling when Postgres isn't running). Should run in FastAPI `lifespan` or an explicit init helper, with `pool_pre_ping=True` on SQLAlchemy engine.
- **No Alembic Configuration:** `alembic` is installed in `requirements.txt`, but `alembic.ini` and `migrations/` do not exist yet.

---

## 9. Testing Gaps

- **Backend:** 0 automated tests. No test fixtures, no API integration tests for Auth, Income, Expenses, Budgets, Dashboard, Health Score V2 edge cases, Analytics, Insights, User Isolation, or AI endpoints.
- **Frontend:** Production build currently fails (`TS1484`). No automated unit/component tests or end-to-end verification of all 5 critical scenarios.

---

## 10. Deployment Readiness

**Current Status: Not Ready for Production.**
- Frontend `npm run build` fails.
- Hardcoded `SECRET_KEY`, hardcoded `CORS` origins, hardcoded `http://127.0.0.1:8000` API URL.
- Missing `google-genai`, `python-multipart`, `httpx` from `backend/requirements.txt`.
- No `/health` endpoint.
- No `.env.example` files, no `alembic` migrations, no Dockerfiles / `docker-compose.yml` / hosting config, no `docs/DEPLOYMENT.md` or `docs/USER_GUIDE.md`.
- Outdated `README.md` with escaped markdown characters (`\#`, `\-`).

---

## 11. Recommended Implementation Sequence

1. **Phase 2 — Core Backend Reliability, Bug Fixes & Security:**
   - Fix `SECRET_KEY`, `CORS_ORIGINS`, `DATABASE_URL` config (`app/core/config.py`), `pool_pre_ping`, `/health` endpoint, FastAPI lifespan.
   - Fix cross-user `chat_memory_service.py` leak (keyed by `user_id`), `financial_context_service.py` zero-budget status, `llm_service.py` lazy client & safe error handling.
   - Fix `User.budgets` relationship, Pydantic validations (`amount > 0`, email normalization, password min length, month/year validation), `insights.py` null-safety & current-month scoping, `analytics.py` real multi-month trends + month/year filters + reports summary endpoint.
   - Add missing dependencies to `backend/requirements.txt` and configure non-destructive Alembic migrations.
2. **Phase 3 — Core Frontend Fixes & Auth Protection:**
   - Fix `AIInput.tsx` `TS1484` build error and `ExpenseForm.tsx` `HEALTH` category bug.
   - Add `ProtectedRoute`, `PublicRoute`, Axios 401 interceptor, `VITE_API_BASE_URL`, `/auth/me` hydration in `AuthContext`, toast notifications (`<Toaster />`), and error rethrowing in hooks.
   - Remove qualitative health-score labels from UI while keeping numerical Financial Health Score V2.
3. **Phase 4 — Polished Fintech UI & Responsive Layout:**
   - Dynamic route-aware `Navbar` title & responsive mobile drawer, functional `ProfileDropdown` (real user name/email + logout redirect), functional `NotificationBell` (real budget alerts derived from dashboard data).
   - Consistent fintech design system (clean cards, subtle borders, refined typography, consistent `₹` Indian Rupee & date formatting, skeletons, empty states, confirmation dialogs across Income/Expenses/Budgets).
   - Complete Dashboard with onboarding checklist for new/zero-budget users, `ExpenseChart` (real category breakdown), and `RecentTransactions` (real latest expenses).
4. **Phase 5 — Financial Features: Search/Filter/Sort/Pagination, Analytics & Reports:**
   - Enhance Income & Expense tables with search, category/month filters, sorting, and pagination.
   - Add **Analytics** page (multi-month income vs. expenses & savings trends, category breakdown, budget utilization, month-over-month comparison).
   - Add **Reports** page (monthly financial summary, income vs. expenses, category breakdown, budget performance) with CSV export.
5. **Phase 6 — AI Financial Coach Polish:**
   - Viewport-constrained responsive chat layout, welcome experience + clickable suggested questions always accessible before first user question, Markdown rendering, loading animation, clear chat (also clearing server-side user memory), auto-scroll, error banner.
6. **Phase 7 — Comprehensive Testing & Verification:**
   - Build full backend test suite covering all endpoints, Financial Health Score V2 edge cases, ₹0 budget initialization, historical month switching, multi-user isolation, and AI endpoints.
   - Run `tsc -b`, `npm run build`, `npm run lint`, and live end-to-end verification of all 5 critical scenarios.
7. **Phase 8 — Code Quality, Deployment Prep & Documentation:**
   - Clean up dead empty files and `any` types.
   - Add `.env.example` files, update `.gitignore`, add `docker/` configs, `docs/DEPLOYMENT.md`, `docs/USER_GUIDE.md`, and updated `README.md`.
