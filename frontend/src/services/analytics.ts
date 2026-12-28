import api from "./api";

export interface MonthlySummary {
    month: string;
    total_income: number;
    total_expenses: number;
    total_savings: number;
    savings_rate: number;
}

export interface CategoryBreakdownItem {
    category: string;
    amount: number;
    percentage: number;
}

export interface TrendPoint {
    label: string;
    month: number;
    year: number;
    income: number;
    expenses: number;
    savings: number;
    budget_limit: number;
}

export interface BudgetPerformanceItem {
    month: string;
    year: number;
    label: string;
    monthly_limit: number;
    total_expenses: number;
    remaining: number;
    usage_percentage: number;
    status: string;
}

export interface MonthOverMonthComparison {
    current_label: string;
    previous_label: string;
    income_change_pct: number | null;
    expense_change_pct: number | null;
    savings_change_pct: number | null;
    current_income: number;
    previous_income: number;
    current_expenses: number;
    previous_expenses: number;
    current_savings: number;
    previous_savings: number;
}

export interface InsightItem {
    type: string;
    title: string;
    description: string;
}

export async function getMonthlySummary(
    month?: number,
    year?: number
): Promise<MonthlySummary> {
    const response = await api.get<MonthlySummary>("/analytics/monthly-summary", {
        params:
            month !== undefined && year !== undefined
                ? { month, year }
                : undefined,
    });
    return response.data;
}

export async function getCategoryBreakdown(
    month?: number,
    year?: number
): Promise<CategoryBreakdownItem[]> {
    const response = await api.get<{ categories: CategoryBreakdownItem[] }>(
        "/analytics/category-breakdown",
        {
            params:
                month !== undefined && year !== undefined
                    ? { month, year }
                    : undefined,
        }
    );
    return response.data.categories;
}

export async function getMonthlyTrends(months = 6): Promise<TrendPoint[]> {
    const response = await api.get<{ months: TrendPoint[] }>(
        "/analytics/monthly-trends",
        { params: { months } }
    );
    return response.data.months;
}

export async function getBudgetPerformance(): Promise<BudgetPerformanceItem[]> {
    const response = await api.get<{ items: BudgetPerformanceItem[] }>(
        "/analytics/budget-performance"
    );
    return response.data.items;
}

export async function getMonthOverMonth(
    month?: number,
    year?: number
): Promise<MonthOverMonthComparison> {
    const response = await api.get<MonthOverMonthComparison>(
        "/analytics/month-over-month",
        {
            params:
                month !== undefined && year !== undefined
                    ? { month, year }
                    : undefined,
        }
    );
    return response.data;
}

export async function getInsights(): Promise<InsightItem[]> {
    const response = await api.get<{ insights: InsightItem[] }>("/insights/");
    return response.data.insights;
}
