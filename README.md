# GradFund

**GradFund** is a full-stack personal finance management platform designed to help individuals track income, control expenses, manage monthly budgets, analyze multi-month financial trends, export reports, and receive AI-powered financial guidance grounded in their real financial records.

---

## Key Features

- **Secure Authentication & Account Isolation:** JWT authentication (`HS256`), bcrypt password hashing, normalized email uniqueness, protected routes, automatic 401 session handling, and strict per-user data isolation across every API and AI chat memory.
- **Automatic ₹0 Monthly Budget Initialization:** Every user starts with a `₹0` monthly budget initialized automatically on registration, login, or dashboard load — never overwriting user-defined limits.
- **Income & Expense Management:** Complete CRUD with Indian Rupee (`₹`) formatting, category tagging, month/overall filtering, search, category & date-range filters, sorting, pagination, and delete confirmation dialogs.
- **Financial Health Score V2:** Continuous 0–100 numerical scoring model combining **Savings Health (40%)**, **Budget Discipline (35%)**, and **Financial Margin (25%)**, with safeguards for zero-income and zero-budget states.
- **Real-Time Dashboard:** Month-switchable KPIs, onboarding checklist for new accounts, budget utilization progress, savings overview, category donut chart, recent transactions, live notification alerts, and AI insight summary.
- **Analytics & Reports:** Month-over-month comparisons, 3M/6M/12M cash flow trends, budget utilization history, automated insights, and UTF-8 CSV exports for summaries, expenses, income, and budget performance.
- **AI Financial Coach:** Transaction-aware financial chat powered by Google Gemini with Markdown rendering, suggested prompts, per-user conversation memory, and clear-chat synchronization.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, shadcn/ui, Lucide React, React Hook Form, Zod v4, Axios, `react-markdown`, Sonner |
| **Backend** | Python 3.11, FastAPI, SQLAlchemy 2.0, Alembic, PostgreSQL (`psycopg` 3), Pydantic v2, `python-jose`, `passlib` (bcrypt) |
| **AI** | Google Gemini (`google-genai`) with transaction-aware financial context & prompt pipeline |

---

## Local Development Setup

### 1. Backend

```bash
cd backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
# Edit backend/.env with your PostgreSQL DATABASE_URL, JWT_SECRET_KEY, and GEMINI_API_KEY

# Initialize tables and apply migrations
python -c "from app.database.init_db import init_db; init_db()"
alembic upgrade head

# Start API server
uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000` (interactive OpenAPI docs at `http://127.0.0.1:8000/docs`, health check at `http://127.0.0.1:8000/health`).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173`.

---

## Running Tests & Verification

### Backend Tests

```bash
cd backend
python -m unittest discover -s tests -v
```

### Frontend Type-Check, Build & Lint

```bash
cd frontend
npm run build
npm run lint
```

---

## Documentation

- [Project Audit](docs/PROJECT_AUDIT.md) — Architecture analysis and audit findings.
- [Completion Tracker](docs/PROJECT_COMPLETION_TRACKER.md) — Phase-by-phase implementation status.
- [Deployment Guide](docs/DEPLOYMENT.md) — Production setup for PostgreSQL, FastAPI, Vite, Docker, CORS, and migrations.
- [User Guide](docs/USER_GUIDE.md) — End-to-end walkthrough of GradFund features.
