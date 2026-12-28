import os
import sys
import unittest
from datetime import date, timedelta
from unittest.mock import patch

# Ensure isolated in-memory SQLite test database before importing app modules
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
os.environ["JWT_SECRET_KEY"] = "test-suite-secret-key-for-gradfund-unit-tests"
os.environ["ENVIRONMENT"] = "test"

BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_ROOT not in sys.path:
    sys.path.insert(0, BACKEND_ROOT)

from fastapi.testclient import TestClient  # noqa: E402

from app.core.security import create_access_token  # noqa: E402
from app.database.session import Base, SessionLocal, engine  # noqa: E402
from app.models.budget import Budget  # noqa: E402
from app.services.chat_memory_service import clear_history, get_history  # noqa: E402
from app.services.financial_metrics_service import (  # noqa: E402
    calculate_budget_score,
    calculate_budget_usage,
    calculate_health_score,
    calculate_margin_score,
    calculate_savings_rate,
    calculate_savings_score,
)
from main import app  # noqa: E402


class TestFinancialHealthScoreV2(unittest.TestCase):
    def test_zero_income_and_zero_budget(self):
        self.assertEqual(calculate_savings_rate(0, 0), 0.0)
        self.assertEqual(calculate_budget_usage(0, 0), 0.0)
        self.assertEqual(
            calculate_health_score(0, 0, has_budget=False, has_income=False),
            0,
        )

    def test_zero_budget_with_income_does_not_award_budget_points(self):
        # 50% savings => savings_score=95, margin_score=90, budget_score=0 (no budget set)
        score = calculate_health_score(
            0, 50, has_budget=False, has_income=True
        )
        expected = round(95 * 0.40 + 0 * 0.35 + 90 * 0.25)
        self.assertEqual(score, expected)

    def test_standard_v2_weighted_formula(self):
        # usage=40%, savings_rate=40%
        s_score = calculate_savings_score(40)  # 76.0
        b_score = calculate_budget_score(40)   # 92.0
        m_score = calculate_margin_score(40)   # 85.0
        expected = round(s_score * 0.40 + b_score * 0.35 + m_score * 0.25)
        self.assertEqual(calculate_health_score(40, 40), expected)

    def test_over_budget_and_negative_savings(self):
        self.assertEqual(calculate_savings_score(-25), 0.0)
        self.assertEqual(calculate_margin_score(-25), 0.0)
        self.assertEqual(calculate_budget_score(135), 0.0)
        self.assertEqual(calculate_health_score(135, -25), 0)

    def test_high_savings_and_low_usage(self):
        score = calculate_health_score(10, 80)
        self.assertGreaterEqual(score, 95)
        self.assertLessEqual(score, 100)


class TestGradFundAPI(unittest.TestCase):
    def setUp(self):
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)
        clear_history()
        self.client = TestClient(app)
        self.today = date.today()
        self.current_month_name = self.today.strftime("%B")
        self.current_year = self.today.year

    def tearDown(self):
        clear_history()

    def register_and_login(
        self,
        email: str = "alice@example.com",
        password: str = "SecurePass123",
        full_name: str = "Alice Sharma",
    ) -> dict[str, str]:
        reg = self.client.post(
            "/auth/register",
            json={
                "full_name": full_name,
                "email": email,
                "password": password,
            },
        )
        self.assertEqual(reg.status_code, 200, reg.text)

        login = self.client.post(
            "/auth/login",
            data={"username": email, "password": password},
        )
        self.assertEqual(login.status_code, 200, login.text)
        token = login.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}

    # --------------------------------------------------
    # HEALTH CHECK
    # --------------------------------------------------

    def test_health_endpoint(self):
        resp = self.client.get("/health")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.json()["status"], "ok")
        self.assertEqual(resp.json()["database"], "connected")

    # --------------------------------------------------
    # AUTHENTICATION & ZERO-BUDGET INITIALIZATION
    # --------------------------------------------------

    def test_auth_lifecycle_and_zero_budget_creation(self):
        headers = self.register_and_login("NewUser@Example.com", "StrongPass123", "Rohan Verma")

        # Duplicate email rejected (case-insensitive)
        dup = self.client.post(
            "/auth/register",
            json={
                "full_name": "Rohan Clone",
                "email": "newuser@example.com",
                "password": "StrongPass123",
            },
        )
        self.assertEqual(dup.status_code, 400)

        # Weak password rejected
        weak = self.client.post(
            "/auth/register",
            json={
                "full_name": "Short Pass",
                "email": "short@example.com",
                "password": "123",
            },
        )
        self.assertEqual(weak.status_code, 422)

        # Invalid login rejected
        bad_login = self.client.post(
            "/auth/login",
            data={"username": "newuser@example.com", "password": "WrongPassword"},
        )
        self.assertEqual(bad_login.status_code, 401)

        # /auth/me returns normalized user
        me = self.client.get("/auth/me", headers=headers)
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()["email"], "newuser@example.com")
        self.assertEqual(me.json()["full_name"], "Rohan Verma")

        # Automatic ₹0 current-month budget was created on registration
        budgets = self.client.get("/budget/", headers=headers)
        self.assertEqual(budgets.status_code, 200)
        budget_list = budgets.json()
        self.assertEqual(len(budget_list), 1)
        self.assertEqual(budget_list[0]["monthly_limit"], 0.0)
        self.assertEqual(budget_list[0]["month"], self.current_month_name)
        self.assertEqual(budget_list[0]["year"], self.current_year)

        # Expired token rejected
        expired_token = create_access_token(
            {"sub": "newuser@example.com"},
            expires_delta=timedelta(minutes=-5),
        )
        expired_resp = self.client.get(
            "/auth/me",
            headers={"Authorization": f"Bearer {expired_token}"},
        )
        self.assertEqual(expired_resp.status_code, 401)

    def test_existing_user_login_initializes_missing_budget_without_overwriting(self):
        headers = self.register_and_login("existing@example.com")
        budgets = self.client.get("/budget/", headers=headers).json()
        budget_id = budgets[0]["id"]

        # Delete current-month budget to simulate legacy user without one
        del_resp = self.client.delete(f"/budget/{budget_id}", headers=headers)
        self.assertEqual(del_resp.status_code, 200)
        self.assertEqual(len(self.client.get("/budget/", headers=headers).json()), 0)

        # Login again -> ₹0 current-month budget initialized automatically
        login = self.client.post(
            "/auth/login",
            data={"username": "existing@example.com", "password": "SecurePass123"},
        )
        self.assertEqual(login.status_code, 200)
        budgets_after = self.client.get("/budget/", headers=headers).json()
        self.assertEqual(len(budgets_after), 1)
        self.assertEqual(budgets_after[0]["monthly_limit"], 0.0)

        # User updates budget to ₹18,000
        upd = self.client.put(
            f"/budget/{budgets_after[0]['id']}",
            headers=headers,
            json={
                "monthly_limit": 18000,
                "month": self.current_month_name,
                "year": self.current_year,
            },
        )
        self.assertEqual(upd.status_code, 200)

        # Re-login MUST NOT overwrite ₹18,000 or create duplicate
        self.client.post(
            "/auth/login",
            data={"username": "existing@example.com", "password": "SecurePass123"},
        )
        budgets_final = self.client.get("/budget/", headers=headers).json()
        self.assertEqual(len(budgets_final), 1)
        self.assertEqual(budgets_final[0]["monthly_limit"], 18000.0)

    # --------------------------------------------------
    # INCOME, EXPENSE, BUDGET CRUD & DASHBOARD SCENARIOS
    # --------------------------------------------------

    def test_end_to_end_new_user_financial_flow(self):
        headers = self.register_and_login("student@example.com")

        # 1. Zero-state dashboard loads cleanly with no div-by-zero
        dash0 = self.client.get("/dashboard/", headers=headers)
        self.assertEqual(dash0.status_code, 200)
        d0 = dash0.json()
        self.assertEqual(d0["monthly_limit"], 0.0)
        self.assertEqual(d0["total_income"], 0.0)
        self.assertEqual(d0["total_expenses"], 0.0)
        self.assertEqual(d0["health_score"], 0)
        self.assertEqual(d0["budget_status"], "Budget Not Set")

        # Insights endpoint does not crash when zero expenses exist
        ins0 = self.client.get("/insights/", headers=headers)
        self.assertEqual(ins0.status_code, 200)

        # 2. Configure monthly budget to ₹20,000
        budgets = self.client.get("/budget/", headers=headers).json()
        b_id = budgets[0]["id"]
        b_upd = self.client.put(
            f"/budget/{b_id}",
            headers=headers,
            json={
                "monthly_limit": 20000,
                "month": self.current_month_name,
                "year": self.current_year,
            },
        )
        self.assertEqual(b_upd.status_code, 200)

        # Duplicate budget for same month rejected
        b_dup = self.client.post(
            "/budget/",
            headers=headers,
            json={
                "monthly_limit": 15000,
                "month": self.current_month_name,
                "year": self.current_year,
            },
        )
        self.assertEqual(b_dup.status_code, 400)

        # 3. Add income (₹50,000 Stipend)
        inc_create = self.client.post(
            "/income/",
            headers=headers,
            json={
                "source": "Internship Stipend",
                "amount": 50000,
                "month": self.current_month_name,
                "year": self.current_year,
            },
        )
        self.assertEqual(inc_create.status_code, 200)
        inc_id = inc_create.json()["id"]

        # Duplicate source+month+year -> 409
        inc_dup = self.client.post(
            "/income/",
            headers=headers,
            json={
                "source": "Internship Stipend",
                "amount": 10000,
                "month": self.current_month_name,
                "year": self.current_year,
            },
        )
        self.assertEqual(inc_dup.status_code, 409)

        # 4. Add expenses (including HEALTH category!)
        exp1 = self.client.post(
            "/expenses/",
            headers=headers,
            json={
                "title": "Mess & Groceries",
                "amount": 6000,
                "category": "FOOD",
                "expense_date": self.today.isoformat(),
            },
        )
        self.assertEqual(exp1.status_code, 200)

        exp2 = self.client.post(
            "/expenses/",
            headers=headers,
            json={
                "title": "Pharmacy Checkup",
                "amount": 4000,
                "category": "HEALTH",
                "expense_date": self.today.isoformat(),
            },
        )
        self.assertEqual(exp2.status_code, 200)
        exp2_id = exp2.json()["id"]

        # Negative expense rejected
        bad_exp = self.client.post(
            "/expenses/",
            headers=headers,
            json={
                "title": "Invalid",
                "amount": -100,
                "category": "OTHER",
                "expense_date": self.today.isoformat(),
            },
        )
        self.assertEqual(bad_exp.status_code, 422)

        # 5. Verify dashboard metrics updated accurately
        dash1 = self.client.get("/dashboard/", headers=headers).json()
        self.assertEqual(dash1["monthly_limit"], 20000.0)
        self.assertEqual(dash1["total_income"], 50000.0)
        self.assertEqual(dash1["total_expenses"], 10000.0)
        self.assertEqual(dash1["remaining_budget"], 10000.0)
        self.assertEqual(dash1["net_savings"], 40000.0)
        self.assertEqual(dash1["savings_rate"], 80.0)
        self.assertEqual(dash1["usage_percentage"], 50.0)
        self.assertEqual(dash1["budget_status"], "Within Budget")
        self.assertGreater(dash1["health_score"], 90)

        # 6. Edit & delete expense and verify dashboard recalculates
        upd_exp = self.client.put(
            f"/expenses/{exp2_id}",
            headers=headers,
            json={
                "title": "Pharmacy & Dental",
                "amount": 16000,
                "category": "HEALTH",
                "expense_date": self.today.isoformat(),
            },
        )
        self.assertEqual(upd_exp.status_code, 200)

        dash_over = self.client.get("/dashboard/", headers=headers).json()
        self.assertEqual(dash_over["total_expenses"], 22000.0)
        self.assertEqual(dash_over["remaining_budget"], -2000.0)
        self.assertEqual(dash_over["usage_percentage"], 110.0)
        self.assertEqual(dash_over["budget_status"], "Over Budget")

        # Edit income & delete expense
        self.client.put(
            f"/income/{inc_id}",
            headers=headers,
            json={
                "source": "Internship Stipend",
                "amount": 60000,
                "month": self.current_month_name,
                "year": self.current_year,
            },
        )
        self.client.delete(f"/expenses/{exp2_id}", headers=headers)
        dash_after = self.client.get("/dashboard/", headers=headers).json()
        self.assertEqual(dash_after["total_income"], 60000.0)
        self.assertEqual(dash_after["total_expenses"], 6000.0)
        self.assertEqual(dash_after["net_savings"], 54000.0)

    # --------------------------------------------------
    # HISTORICAL DATA & ANALYTICS
    # --------------------------------------------------

    def test_historical_months_and_analytics(self):
        headers = self.register_and_login("history@example.com")

        # Compute previous month
        if self.today.month == 1:
            prev_month, prev_year = 12, self.today.year - 1
        else:
            prev_month, prev_year = self.today.month - 1, self.today.year
        prev_month_name = date(prev_year, prev_month, 1).strftime("%B")
        prev_date = date(prev_year, prev_month, 15).isoformat()

        # Add previous month income, budget, expense
        self.client.post(
            "/income/",
            headers=headers,
            json={"source": "Part-time", "amount": 20000, "month": prev_month_name, "year": prev_year},
        )
        self.client.post(
            "/budget/",
            headers=headers,
            json={"monthly_limit": 12000, "month": prev_month_name, "year": prev_year},
        )
        self.client.post(
            "/expenses/",
            headers=headers,
            json={"title": "Books", "amount": 3000, "category": "EDUCATION", "expense_date": prev_date},
        )

        # Add current month expense
        self.client.post(
            "/expenses/",
            headers=headers,
            json={"title": "Metro Pass", "amount": 1500, "category": "TRANSPORT", "expense_date": self.today.isoformat()},
        )

        # Filter expenses by previous month
        prev_exps = self.client.get(
            f"/expenses/?month={prev_month}&year={prev_year}",
            headers=headers,
        ).json()
        self.assertEqual(len(prev_exps), 1)
        self.assertEqual(prev_exps[0]["title"], "Books")

        # Filter expenses by current month
        cur_exps = self.client.get(
            f"/expenses/?month={self.today.month}&year={self.current_year}",
            headers=headers,
        ).json()
        self.assertEqual(len(cur_exps), 1)
        self.assertEqual(cur_exps[0]["title"], "Metro Pass")

        # Analytics monthly trends returns 6 distinct months with real values
        trends = self.client.get("/analytics/monthly-trends?months=6", headers=headers).json()
        self.assertEqual(len(trends["months"]), 6)
        self.assertEqual(trends["months"][-2]["income"], 20000.0)
        self.assertEqual(trends["months"][-2]["expenses"], 3000.0)
        self.assertEqual(trends["months"][-1]["expenses"], 1500.0)

        # Analytics budget performance
        perf = self.client.get("/analytics/budget-performance", headers=headers).json()
        self.assertEqual(len(perf["items"]), 2)

        # Month-over-month comparison
        mom = self.client.get("/analytics/month-over-month", headers=headers).json()
        self.assertEqual(mom["previous_income"], 20000.0)
        self.assertEqual(mom["previous_expenses"], 3000.0)
        self.assertEqual(mom["current_expenses"], 1500.0)

    # --------------------------------------------------
    # MULTI-USER DATA ISOLATION & AI MEMORY ISOLATION
    # --------------------------------------------------

    def test_multi_user_isolation_and_ai_endpoints(self):
        headers_a = self.register_and_login("usera@example.com", "PasswordA123", "User A")
        headers_b = self.register_and_login("userb@example.com", "PasswordB123", "User B")

        # User A creates income, expense, budget update
        inc_a = self.client.post(
            "/income/",
            headers=headers_a,
            json={"source": "Secret Salary", "amount": 95000, "month": self.current_month_name, "year": self.current_year},
        ).json()
        exp_a = self.client.post(
            "/expenses/",
            headers=headers_a,
            json={"title": "Private Laptop", "amount": 45000, "category": "EDUCATION", "expense_date": self.today.isoformat()},
        ).json()
        bud_a = self.client.get("/budget/", headers=headers_a).json()[0]

        # User B sees NONE of User A's records
        self.assertEqual(self.client.get("/income/", headers=headers_b).json(), [])
        self.assertEqual(self.client.get("/expenses/", headers=headers_b).json(), [])
        self.assertEqual(self.client.get("/dashboard/", headers=headers_b).json()["total_income"], 0.0)

        # User B cannot edit or delete User A's records
        self.assertEqual(self.client.delete(f"/income/{inc_a['id']}", headers=headers_b).status_code, 404)
        self.assertEqual(self.client.delete(f"/expenses/{exp_a['id']}", headers=headers_b).status_code, 404)
        self.assertEqual(self.client.delete(f"/budget/{bud_a['id']}", headers=headers_b).status_code, 404)

        # AI advice works for both users using their own data
        advice_a = self.client.get("/ai/advice", headers=headers_a)
        advice_b = self.client.get("/ai/advice", headers=headers_b)
        self.assertEqual(advice_a.status_code, 200)
        self.assertEqual(advice_b.status_code, 200)

        # AI chat isolates conversation history per user
        captured_prompts: list[str] = []

        def fake_llm(prompt: str) -> str:
            captured_prompts.append(prompt)
            return "Personalized financial advice response."

        with patch("app.api.ai.generate_ai_response", side_effect=fake_llm):
            chat_a = self.client.post(
                "/ai/chat",
                headers=headers_a,
                json={"question": "My confidential question about ₹95000"},
            )
            self.assertEqual(chat_a.status_code, 200)

            chat_b = self.client.post(
                "/ai/chat",
                headers=headers_b,
                json={"question": "How is my budget looking?"},
            )
            self.assertEqual(chat_b.status_code, 200)

        # User B's prompt MUST NOT contain User A's question or Private Laptop!
        self.assertIn("Private Laptop", captured_prompts[0])
        self.assertNotIn("Private Laptop", captured_prompts[1])
        self.assertNotIn("My confidential question", captured_prompts[1])

        # Clearing User A's chat does not clear User B's chat
        me_a = self.client.get("/auth/me", headers=headers_a).json()
        me_b = self.client.get("/auth/me", headers=headers_b).json()
        self.client.post("/ai/clear", headers=headers_a)
        self.assertEqual(get_history(me_a["id"]), [])
        self.assertGreater(len(get_history(me_b["id"])), 0)

    def test_dashboard_edge_cases_and_unauthenticated_protection(self):
        # All protected endpoints reject unauthenticated requests with 401
        for path in [
            "/auth/me",
            "/users/me",
            "/dashboard/",
            "/income/",
            "/expenses/",
            "/budget/",
            "/analytics/monthly-summary",
            "/analytics/monthly-trends",
            "/analytics/category-breakdown",
            "/analytics/budget-performance",
            "/insights/",
            "/ai/advice",
        ]:
            resp = self.client.get(path)
            self.assertEqual(resp.status_code, 401, f"{path} should require auth")

        # Case A: Income only, no expenses, zero budget
        headers_inc = self.register_and_login("incomeonly@example.com")
        self.client.post(
            "/income/",
            headers=headers_inc,
            json={
                "source": "Scholarship",
                "amount": 30000,
                "month": self.current_month_name,
                "year": self.current_year,
            },
        )
        d_inc = self.client.get("/dashboard/", headers=headers_inc).json()
        self.assertEqual(d_inc["total_income"], 30000.0)
        self.assertEqual(d_inc["total_expenses"], 0.0)
        self.assertEqual(d_inc["net_savings"], 30000.0)
        self.assertEqual(d_inc["savings_rate"], 100.0)
        self.assertEqual(d_inc["budget_status"], "Budget Not Set")
        # Budget discipline is 0 when budget not set, so max score is 65
        self.assertLessEqual(d_inc["health_score"], 65)

        # Case B: Expenses only, no income, zero budget -> no div-by-zero
        headers_exp = self.register_and_login("exponly@example.com")
        self.client.post(
            "/expenses/",
            headers=headers_exp,
            json={
                "title": "Dinner",
                "amount": 1200,
                "category": "FOOD",
                "expense_date": self.today.isoformat(),
            },
        )
        d_exp = self.client.get("/dashboard/", headers=headers_exp).json()
        self.assertEqual(d_exp["total_income"], 0.0)
        self.assertEqual(d_exp["total_expenses"], 1200.0)
        self.assertEqual(d_exp["net_savings"], -1200.0)
        self.assertEqual(d_exp["savings_rate"], 0.0)
        self.assertEqual(d_exp["usage_percentage"], 0.0)
        self.assertEqual(d_exp["health_score"], 0)

        # Expense filtering validation: only month without year -> 400
        bad_filter = self.client.get("/expenses/?month=5", headers=headers_exp)
        self.assertEqual(bad_filter.status_code, 400)


if __name__ == "__main__":
    unittest.main()
