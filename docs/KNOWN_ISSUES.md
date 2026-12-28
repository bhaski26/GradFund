# GradFund — Known Issues & Limitations

> **Last Audited:** 2026-12-28
> **Scope:** Verified bugs, architectural limitations, and pre-deployment risks identified during the final audit. No fixes were applied during the audit phase.

---

## High Priority (Verify / Address Before Production)

### 1. Unverified Default Gemini Model Name (`gemini-3.6-flash`)
- **Location:** `backend/app/core/config.py:14`, `backend/app/services/llm_service.py:29`
- **Details:** The original backend hardcoded `model="gemini-3.6-flash"`, which was intentionally preserved as the default of `GEMINI_MODEL` per the AI-backend freeze rule. Because the sandbox has no outbound network access, live Gemini API generation could not be executed.
- **Risk:** If `gemini-3.6-flash` is not an active model ID in the Google Gemini API, `/ai/chat` will catch the API error and return the safe fallback message (*"GradFund AI is temporarily unavailable..."*).
- **Mitigation:** Test `/ai/chat` against the live Gemini API before deployment and set `GEMINI_MODEL` in `backend/.env` (e.g., to your active Gemini Flash model) if required.

### 2. Process-Local In-Memory AI Chat History Under Multi-Worker Deployments
- **Location:** `backend/app/services/chat_memory_service.py`, `docs/DEPLOYMENT.md`
- **Details:** Conversation history is isolated per `user_id`, but stored in a Python process-local dictionary (`_conversation_histories`). `docs/DEPLOYMENT.md` shows `--workers 2` as an example Uvicorn command.
- **Risk:** With >1 worker process, sequential chat requests from the same user may hit different workers and lose conversation context; container restarts also wipe chat memory.
- **Mitigation:** Deploy with `--workers 1` initially, or persist chat history in PostgreSQL / Redis before scaling horizontally.

### 3. No Rate Limiting on Authentication Endpoints
- **Location:** `backend/app/api/auth.py` (`/auth/login`, `/auth/register`)
- **Details:** There is currently no IP or account rate limiter (e.g., `slowapi` or reverse-proxy throttling) on login/registration endpoints.
- **Risk:** Susceptible to credential-stuffing or brute-force attempts on a public internet deployment.
- **Mitigation:** Configure rate limiting at the API gateway / reverse proxy (Cloudflare, Nginx, Render) or add FastAPI middleware prior to public launch.

---

## Medium Priority (UX & Operational Improvements)

### 4. New-User `/ai/advice` Wording for `₹0` Budget / Zero Activity
- **Location:** `backend/app/services/ai_service.py:109-115` (intentionally frozen)
- **Details:** When a brand-new user with ₹0 income, ₹0 expenses, and ₹0 budget opens AI Coach, `GET /ai/advice` returns: *"Your financial health score is 0/100. Your financial position needs attention. Focus on reducing expenses and improving your monthly savings."*
- **Impact:** Slightly jarring for a first-time user who has not yet recorded any transactions.

### 5. `NotificationBell` Fetches `/dashboard/` Independently on Every Page Mount
- **Location:** `frontend/src/components/layout/NotificationBell.tsx`
- **Details:** `NotificationBell` mounts inside each page's `<DashboardLayout>` and issues a `GET /dashboard/` request on mount.
- **Impact:** Causes an extra `/dashboard/` request on non-dashboard pages (and a duplicate request on `/dashboard`), and updating a budget on `/budget` does not clear the bell badge until the user navigates to another page.

### 6. Dashboard Setup Checklist Appears on Historical Unconfigured Months
- **Location:** `frontend/src/components/dashboard/DashboardHeader.tsx:55`
- **Details:** `isUnconfigured` checks `monthlyLimit <= 0 || (totalIncome === 0 && totalExpenses === 0)` without checking whether the selected period is the current month.
- **Impact:** Switching the Dashboard period dropdown to an older month with no records shows the onboarding setup checklist.

### 7. Heavy Unused ML Dependencies in `backend/requirements.txt`
- **Location:** `backend/requirements.txt`
- **Details:** Legacy packages (`prophet`, `cmdstanpy`, `stanio`, `matplotlib`, `scikit-learn`, `scipy`, `pandas`, `pillow`, `redis`) remain pinned in `requirements.txt` although none of the active routers/services import them.
- **Impact:** Significantly increases Docker image size and build duration (`pip install`).

### 8. Floating-Point Database Columns (`Float`)
- **Location:** `backend/app/models/{income,expense,budget}.py`
- **Details:** Financial amounts use SQLAlchemy `Float` (preserved to avoid destructive type alterations on existing PostgreSQL tables), with `round(..., 2)` applied in services and routers.
- **Impact:** Adequate for typical personal finance ranges, though migrating to `Numeric(12, 2)` via Alembic is recommended for long-term accounting precision.

---

## Low Priority / Minor Notes

### 9. JWT Access Token Storage & Revocation
- **Location:** `frontend/src/contexts/AuthContext.tsx`, `backend/app/core/security.py`
- **Details:** Access tokens expire after 60 minutes with no refresh-token flow or server-side logout blocklist, and tokens are stored in `localStorage`.
- **Impact:** Standard for SPA MVPs; if XSS ever occurred, tokens in `localStorage` would be readable, and signed-out tokens remain valid until natural expiration.

### 10. Two Upstream `oxlint` Fast-Refresh Warnings in shadcn UI Primitives
- **Location:** `frontend/src/components/ui/button.tsx:58`, `frontend/src/components/ui/badge.tsx:49`
- **Details:** Standard shadcn files export both the component and its `cva` variants helper (`buttonVariants`, `badgeVariants`). Zero errors; zero warnings in GradFund application code.

### 11. Client-Side Pagination on Income & Expenses Tables
- **Location:** `frontend/src/components/income/IncomeTable.tsx`, `frontend/src/components/expenses/ExpenseTable.tsx`
- **Details:** All records for the selected period are fetched and paginated client-side (10 rows/page). Works smoothly for personal finance volumes, though server-side pagination would be needed if an individual user accumulated tens of thousands of transactions in one view.

### 12. Starlette `TestClient` Deprecation Warning
- **Location:** `backend/tests/test_api.py`
- **Details:** Running `unittest` emits `StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated; install httpx2 instead.` This is a benign dependency warning in Starlette 1.3.1 / FastAPI 0.139.0 and does not affect runtime or test results.
