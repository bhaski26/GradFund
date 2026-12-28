import { useCallback, useEffect, useState } from "react";
import {
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    Lightbulb,
    Minus,
    RefreshCw,
} from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import ExpenseChart from "@/components/dashboard/ExpenseChart";
import { Button } from "@/components/ui/button";
import {
    getBudgetPerformance,
    getCategoryBreakdown,
    getInsights,
    getMonthOverMonth,
    getMonthlyTrends,
    type BudgetPerformanceItem,
    type CategoryBreakdownItem,
    type InsightItem,
    type MonthOverMonthComparison,
    type TrendPoint,
} from "@/services/analytics";
import { formatCurrency } from "@/utils/formatCurrency";
import { getErrorMessage } from "@/utils/getErrorMessage";

function ChangeBadge({
    pct,
    invertColors = false,
}: {
    pct: number | null;
    invertColors?: boolean;
}) {
    if (pct === null) {
        return (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                <Minus className="h-3 w-3" />
                No prior baseline
            </span>
        );
    }

    const isPositive = pct > 0;
    const isNeutral = pct === 0;
    const isGood = invertColors ? !isPositive : isPositive;

    const colorClass = isNeutral
        ? "bg-slate-100 text-slate-600"
        : isGood
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700";

    return (
        <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${colorClass}`}
        >
            {isNeutral ? (
                <Minus className="h-3 w-3" />
            ) : isPositive ? (
                <ArrowUpRight className="h-3 w-3" />
            ) : (
                <ArrowDownRight className="h-3 w-3" />
            )}
            {pct > 0 ? "+" : ""}
            {pct.toFixed(1)}% vs prior month
        </span>
    );
}

export default function AnalyticsPage() {
    const [monthsWindow, setMonthsWindow] = useState(6);
    const [trends, setTrends] = useState<TrendPoint[]>([]);
    const [categories, setCategories] = useState<CategoryBreakdownItem[]>([]);
    const [budgetPerf, setBudgetPerf] = useState<BudgetPerformanceItem[]>([]);
    const [mom, setMom] = useState<MonthOverMonthComparison | null>(null);
    const [insights, setInsights] = useState<InsightItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadAnalytics = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [trendData, catData, perfData, momData, insightData] =
                await Promise.all([
                    getMonthlyTrends(monthsWindow),
                    getCategoryBreakdown(),
                    getBudgetPerformance(),
                    getMonthOverMonth(),
                    getInsights(),
                ]);
            setTrends(trendData);
            setCategories(catData);
            setBudgetPerf(perfData);
            setMom(momData);
            setInsights(insightData);
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Failed to load analytics data."));
        } finally {
            setLoading(false);
        }
    }, [monthsWindow]);

    useEffect(() => {
        void loadAnalytics();
    }, [loadAnalytics]);

    const maxTrendValue = Math.max(
        1,
        ...trends.flatMap((t) => [t.income, t.expenses, Math.max(0, t.savings)])
    );
    const hasTrendData = trends.some(
        (t) => t.income > 0 || t.expenses > 0 || t.budget_limit > 0
    );

    return (
        <DashboardLayout>
            {loading ? (
                <div className="space-y-6 animate-pulse">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {[1, 2, 3].map((i) => (
                            <div
                                key={i}
                                className="h-32 rounded-xl bg-slate-200/70"
                            />
                        ))}
                    </div>
                    <div className="h-72 rounded-xl bg-slate-200/70" />
                    <div className="grid gap-6 lg:grid-cols-2">
                        <div className="h-64 rounded-xl bg-slate-200/70" />
                        <div className="h-64 rounded-xl bg-slate-200/70" />
                    </div>
                </div>
            ) : error ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-10 text-center">
                    <p className="text-sm font-medium text-rose-600">{error}</p>
                    <Button variant="outline" onClick={() => void loadAnalytics()}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Retry
                    </Button>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Month-over-Month Comparison */}
                    {mom && (
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                    Income ({mom.current_label})
                                </p>
                                <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                                    {formatCurrency(mom.current_income)}
                                </p>
                                <div className="mt-2.5">
                                    <ChangeBadge pct={mom.income_change_pct} />
                                </div>
                                <p className="mt-2 text-xs text-slate-400">
                                    Prior ({mom.previous_label}):{" "}
                                    {formatCurrency(mom.previous_income)}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                    Expenses ({mom.current_label})
                                </p>
                                <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                                    {formatCurrency(mom.current_expenses)}
                                </p>
                                <div className="mt-2.5">
                                    <ChangeBadge
                                        pct={mom.expense_change_pct}
                                        invertColors
                                    />
                                </div>
                                <p className="mt-2 text-xs text-slate-400">
                                    Prior ({mom.previous_label}):{" "}
                                    {formatCurrency(mom.previous_expenses)}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                                    Net Savings ({mom.current_label})
                                </p>
                                <p className="mt-2 text-2xl font-semibold text-slate-900 tabular-nums">
                                    {formatCurrency(mom.current_savings)}
                                </p>
                                <div className="mt-2.5">
                                    <ChangeBadge pct={mom.savings_change_pct} />
                                </div>
                                <p className="mt-2 text-xs text-slate-400">
                                    Prior ({mom.previous_label}):{" "}
                                    {formatCurrency(mom.previous_savings)}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Multi-Month Cash Flow Trend */}
                    <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h2 className="text-base font-semibold text-slate-900">
                                    Monthly Income vs. Expenses
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Historical cash flow computed from your
                                    actual records
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                {[3, 6, 12].map((n) => (
                                    <button
                                        key={n}
                                        type="button"
                                        onClick={() => setMonthsWindow(n)}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                                            monthsWindow === n
                                                ? "bg-slate-900 text-white"
                                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        }`}
                                    >
                                        {n}M
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                            <span className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" />
                                Income
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-xs bg-slate-900" />
                                Expenses
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500" />
                                Net Savings (positive)
                            </span>
                        </div>

                        {!hasTrendData ? (
                            <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-12 text-center">
                                <BarChart3 className="h-8 w-8 text-slate-300" />
                                <p className="mt-2.5 text-sm font-medium text-slate-700">
                                    No cash flow history yet
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Add income and expenses to see multi-month
                                    trends here.
                                </p>
                            </div>
                        ) : (
                            <div className="mt-6 overflow-x-auto">
                                <div className="flex min-w-[480px] items-end gap-3 border-b border-slate-200 pb-2 pt-4">
                                    {trends.map((point) => {
                                        const incH =
                                            (point.income / maxTrendValue) *
                                            160;
                                        const expH =
                                            (point.expenses / maxTrendValue) *
                                            160;
                                        const savH =
                                            (Math.max(0, point.savings) /
                                                maxTrendValue) *
                                            160;

                                        return (
                                            <div
                                                key={point.label}
                                                className="flex flex-1 flex-col items-center gap-2"
                                            >
                                                <div className="flex h-44 items-end gap-1.5">
                                                    <div
                                                        title={`Income: ${formatCurrency(point.income)}`}
                                                        className="w-3.5 rounded-t bg-emerald-500 transition-all sm:w-5"
                                                        style={{
                                                            height: `${Math.max(point.income > 0 ? 4 : 0, incH)}px`,
                                                        }}
                                                    />
                                                    <div
                                                        title={`Expenses: ${formatCurrency(point.expenses)}`}
                                                        className="w-3.5 rounded-t bg-slate-900 transition-all sm:w-5"
                                                        style={{
                                                            height: `${Math.max(point.expenses > 0 ? 4 : 0, expH)}px`,
                                                        }}
                                                    />
                                                    <div
                                                        title={`Net Savings: ${formatCurrency(point.savings)}`}
                                                        className="w-3.5 rounded-t bg-indigo-500 transition-all sm:w-5"
                                                        style={{
                                                            height: `${Math.max(point.savings > 0 ? 4 : 0, savH)}px`,
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-[11px] font-medium text-slate-500">
                                                    {point.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Compact numeric ledger beneath chart */}
                                <div className="mt-4 overflow-x-auto">
                                    <table className="w-full min-w-[480px] text-xs">
                                        <thead>
                                            <tr className="border-b border-slate-100 text-slate-400">
                                                <th className="py-2 text-left font-medium">
                                                    Month
                                                </th>
                                                <th className="py-2 text-right font-medium">
                                                    Income
                                                </th>
                                                <th className="py-2 text-right font-medium">
                                                    Expenses
                                                </th>
                                                <th className="py-2 text-right font-medium">
                                                    Net Savings
                                                </th>
                                                <th className="py-2 text-right font-medium">
                                                    Budget
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {[...trends]
                                                .reverse()
                                                .map((point) => (
                                                    <tr key={point.label}>
                                                        <td className="py-2 font-medium text-slate-700">
                                                            {point.label}
                                                        </td>
                                                        <td className="py-2 text-right text-emerald-700 tabular-nums">
                                                            {formatCurrency(
                                                                point.income
                                                            )}
                                                        </td>
                                                        <td className="py-2 text-right text-slate-800 tabular-nums">
                                                            {formatCurrency(
                                                                point.expenses
                                                            )}
                                                        </td>
                                                        <td
                                                            className={`py-2 text-right font-medium tabular-nums ${
                                                                point.savings < 0
                                                                    ? "text-rose-600"
                                                                    : "text-indigo-700"
                                                            }`}
                                                        >
                                                            {formatCurrency(
                                                                point.savings
                                                            )}
                                                        </td>
                                                        <td className="py-2 text-right text-slate-500 tabular-nums">
                                                            {point.budget_limit >
                                                            0
                                                                ? formatCurrency(
                                                                      point.budget_limit
                                                                  )
                                                                : "Not set"}
                                                        </td>
                                                    </tr>
                                                ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Category Breakdown & Insights */}
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ExpenseChart categories={categories} />

                        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
                            <h3 className="text-base font-semibold text-slate-900">
                                Actionable Insights
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Automatically derived from your current month
                                activity
                            </p>

                            {insights.length === 0 ? (
                                <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-10 text-center">
                                    <Lightbulb className="h-8 w-8 text-slate-300" />
                                    <p className="mt-2 text-sm text-slate-500">
                                        Add more activity this month to unlock
                                        personalized insights.
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-4 space-y-3">
                                    {insights.map((ins, idx) => (
                                        <div
                                            key={`${ins.title}-${idx}`}
                                            className="rounded-lg border border-slate-200/70 bg-slate-50/70 p-3.5"
                                        >
                                            <p className="text-sm font-semibold text-slate-900">
                                                {ins.title}
                                            </p>
                                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                {ins.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Budget Utilization Across Months */}
                    {budgetPerf.length > 0 && (
                        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
                            <h3 className="text-base font-semibold text-slate-900">
                                Budget Utilization Trends
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Comparing configured monthly budgets against
                                actual expenses
                            </p>

                            <div className="mt-4 space-y-3">
                                {budgetPerf.slice(0, 6).map((item) => {
                                    const barColor =
                                        item.monthly_limit <= 0
                                            ? "bg-slate-300"
                                            : item.usage_percentage > 100
                                              ? "bg-rose-500"
                                              : item.usage_percentage >= 80
                                                ? "bg-amber-500"
                                                : "bg-emerald-500";

                                    return (
                                        <div
                                            key={item.label}
                                            className="space-y-1.5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                <span className="font-medium text-slate-800">
                                                    {item.label}
                                                </span>
                                                <span className="text-slate-600 tabular-nums">
                                                    {formatCurrency(
                                                        item.total_expenses
                                                    )}{" "}
                                                    /{" "}
                                                    {item.monthly_limit > 0
                                                        ? formatCurrency(
                                                              item.monthly_limit
                                                          )
                                                        : "Not configured"}{" "}
                                                    ({item.status})
                                                </span>
                                            </div>
                                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                                <div
                                                    className={`h-full rounded-full ${barColor}`}
                                                    style={{
                                                        width: `${Math.min(100, Math.max(0, item.usage_percentage))}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </DashboardLayout>
    );
}
