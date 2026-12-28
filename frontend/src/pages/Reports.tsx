import { useCallback, useEffect, useState } from "react";
import { Download, FileSpreadsheet, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import DashboardLayout from "@/components/layout/DashboardLayout";
import MetricCard from "@/components/dashboard/MetricCard";
import { Button } from "@/components/ui/button";

import { MONTHS, getCategoryMeta } from "@/constants/categories";
import { getDashboard, type DashboardData } from "@/services/dashboard";
import { getIncome } from "@/services/income";
import { getExpenses } from "@/services/expenses";
import {
    getBudgetPerformance,
    getCategoryBreakdown,
    type BudgetPerformanceItem,
    type CategoryBreakdownItem,
} from "@/services/analytics";
import type { Income } from "@/types/income";
import type { Expense } from "@/types/expense";
import { formatCurrency, formatDate } from "@/utils/formatCurrency";
import { downloadCsv } from "@/utils/exportCsv";
import { getErrorMessage } from "@/utils/getErrorMessage";

export default function ReportsPage() {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    const [selectedPeriod, setSelectedPeriod] = useState({
        month: currentMonth,
        year: currentYear,
    });

    const [dashboard, setDashboard] = useState<DashboardData | null>(null);
    const [incomes, setIncomes] = useState<Income[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [categories, setCategories] = useState<CategoryBreakdownItem[]>([]);
    const [budgetPerf, setBudgetPerf] = useState<BudgetPerformanceItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const monthName = MONTHS[selectedPeriod.month - 1];
    const periodSlug = `${monthName.toLowerCase()}-${selectedPeriod.year}`;

    const periodOptions = Array.from({ length: 12 }, (_, index) => {
        const d = new Date(currentYear, currentMonth - 1 - index, 1);
        return {
            month: d.getMonth() + 1,
            year: d.getFullYear(),
            label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
        };
    });

    const loadReportData = useCallback(async () => {
        setLoading(true);
        setError("");
        const mName = MONTHS[selectedPeriod.month - 1];

        try {
            const [dashData, incData, expData, catData, perfData] =
                await Promise.all([
                    getDashboard(selectedPeriod.month, selectedPeriod.year),
                    getIncome(mName, selectedPeriod.year),
                    getExpenses(selectedPeriod.month, selectedPeriod.year),
                    getCategoryBreakdown(
                        selectedPeriod.month,
                        selectedPeriod.year
                    ),
                    getBudgetPerformance(),
                ]);

            setDashboard(dashData);
            setIncomes(incData);
            setExpenses(expData);
            setCategories(catData);
            setBudgetPerf(perfData);
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Failed to load report data."));
        } finally {
            setLoading(false);
        }
    }, [selectedPeriod.month, selectedPeriod.year]);

    useEffect(() => {
        void loadReportData();
    }, [loadReportData]);

    function handleExportMonthlySummary() {
        if (!dashboard) return;

        const rows: Array<Array<string | number>> = [
            ["Period", `${monthName} ${selectedPeriod.year}`],
            ["Total Income (INR)", dashboard.total_income.toFixed(2)],
            ["Total Expenses (INR)", dashboard.total_expenses.toFixed(2)],
            ["Net Savings (INR)", dashboard.net_savings.toFixed(2)],
            ["Savings Rate (%)", dashboard.savings_rate.toFixed(2)],
            ["Monthly Budget (INR)", dashboard.monthly_limit.toFixed(2)],
            ["Remaining Budget (INR)", dashboard.remaining_budget.toFixed(2)],
            ["Budget Usage (%)", dashboard.usage_percentage.toFixed(2)],
            ["Budget Status", dashboard.budget_status],
            ["Financial Health Score", `${dashboard.health_score}/100`],
            [],
            ["Expense Category Breakdown", "Amount (INR)", "Share (%)"],
            ...categories.map((c) => [
                c.category,
                c.amount.toFixed(2),
                c.percentage.toFixed(2),
            ]),
        ];

        downloadCsv(
            `gradfund-summary-${periodSlug}.csv`,
            ["Metric / Category", "Value", "Notes"],
            rows
        );
        toast.success(`Exported ${monthName} ${selectedPeriod.year} summary CSV`);
    }

    function handleExportExpenses() {
        downloadCsv(
            `gradfund-expenses-${periodSlug}.csv`,
            ["Date", "Description", "Category", "Amount (INR)"],
            expenses.map((e) => [
                e.expense_date,
                e.title,
                getCategoryMeta(e.category).label,
                e.amount.toFixed(2),
            ])
        );
        toast.success(`Exported ${expenses.length} expense records to CSV`);
    }

    function handleExportIncome() {
        downloadCsv(
            `gradfund-income-${periodSlug}.csv`,
            ["Month", "Year", "Source", "Amount (INR)"],
            incomes.map((i) => [
                i.month,
                i.year,
                i.source,
                i.amount.toFixed(2),
            ])
        );
        toast.success(`Exported ${incomes.length} income records to CSV`);
    }

    function handleExportBudgets() {
        downloadCsv(
            `gradfund-budget-performance.csv`,
            [
                "Period",
                "Monthly Limit (INR)",
                "Actual Expenses (INR)",
                "Remaining (INR)",
                "Usage (%)",
                "Status",
            ],
            budgetPerf.map((b) => [
                b.label,
                b.monthly_limit.toFixed(2),
                b.total_expenses.toFixed(2),
                b.remaining.toFixed(2),
                b.usage_percentage.toFixed(2),
                b.status,
            ])
        );
        toast.success("Exported budget performance report CSV");
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Report Controls */}
                <div className="flex flex-col gap-4 rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Monthly Financial Report — {monthName}{" "}
                            {selectedPeriod.year}
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                            Review authoritative monthly summaries and export
                            clean CSV spreadsheets.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <select
                            aria-label="Select report period"
                            value={`${selectedPeriod.month}-${selectedPeriod.year}`}
                            onChange={(e) => {
                                const [m, y] = e.target.value
                                    .split("-")
                                    .map(Number);
                                setSelectedPeriod({ month: m, year: y });
                            }}
                            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-slate-400"
                        >
                            {periodOptions.map((p) => (
                                <option
                                    key={`${p.month}-${p.year}`}
                                    value={`${p.month}-${p.year}`}
                                >
                                    {p.label}
                                </option>
                            ))}
                        </select>

                        <Button
                            type="button"
                            size="sm"
                            onClick={handleExportMonthlySummary}
                            disabled={loading || !dashboard}
                            className="h-9 gap-1.5 bg-slate-900 text-white hover:bg-slate-800"
                        >
                            <Download className="h-3.5 w-3.5" />
                            Export Summary CSV
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-4 animate-pulse">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {[1, 2, 3, 4].map((i) => (
                                <div
                                    key={i}
                                    className="h-28 rounded-xl bg-slate-200/70"
                                />
                            ))}
                        </div>
                        <div className="h-64 rounded-xl bg-slate-200/70" />
                    </div>
                ) : error || !dashboard ? (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-10 text-center">
                        <p className="text-sm font-medium text-rose-600">
                            {error || "Unable to load report."}
                        </p>
                        <Button
                            variant="outline"
                            onClick={() => void loadReportData()}
                        >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Retry
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Summary KPIs */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            <MetricCard
                                title="Monthly Income"
                                value={formatCurrency(dashboard.total_income)}
                                icon={<FileSpreadsheet className="h-4 w-4" />}
                                iconBgClass="bg-emerald-50"
                                iconColorClass="text-emerald-600"
                            />
                            <MetricCard
                                title="Monthly Expenses"
                                value={formatCurrency(dashboard.total_expenses)}
                                icon={<FileSpreadsheet className="h-4 w-4" />}
                                iconBgClass="bg-amber-50"
                                iconColorClass="text-amber-600"
                            />
                            <MetricCard
                                title="Net Savings"
                                value={formatCurrency(dashboard.net_savings)}
                                subtitle={`Savings rate: ${dashboard.savings_rate.toFixed(1)}%`}
                                icon={<FileSpreadsheet className="h-4 w-4" />}
                                iconBgClass="bg-indigo-50"
                                iconColorClass="text-indigo-600"
                            />
                            <MetricCard
                                title="Health Score"
                                value={`${dashboard.health_score} / 100`}
                                subtitle={dashboard.budget_status}
                                icon={<FileSpreadsheet className="h-4 w-4" />}
                                iconBgClass="bg-slate-100"
                                iconColorClass="text-slate-700"
                            />
                        </div>

                        {/* Export Cards */}
                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        Expense Statement
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {expenses.length} transactions in{" "}
                                        {monthName}
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleExportExpenses}
                                    className="gap-1.5"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    CSV
                                </Button>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        Income Statement
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {incomes.length} sources in {monthName}
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleExportIncome}
                                    className="gap-1.5"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    CSV
                                </Button>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        Budget Performance
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {budgetPerf.length} monthly budgets
                                    </p>
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleExportBudgets}
                                    className="gap-1.5"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    CSV
                                </Button>
                            </div>
                        </div>

                        {/* Category Breakdown & Transaction Ledger */}
                        <div className="grid gap-6 lg:grid-cols-2">
                            <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
                                <h3 className="text-base font-semibold text-slate-900">
                                    Category Breakdown ({monthName})
                                </h3>
                                {categories.length === 0 ? (
                                    <p className="mt-4 text-sm text-slate-500">
                                        No expenses recorded in {monthName}{" "}
                                        {selectedPeriod.year}.
                                    </p>
                                ) : (
                                    <div className="mt-4 overflow-x-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                                                    <th className="py-2.5 text-left font-medium">
                                                        Category
                                                    </th>
                                                    <th className="py-2.5 text-right font-medium">
                                                        Amount
                                                    </th>
                                                    <th className="py-2.5 text-right font-medium">
                                                        Share
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {categories.map((cat) => (
                                                    <tr key={cat.category}>
                                                        <td className="py-2.5 font-medium text-slate-800">
                                                            {cat.category}
                                                        </td>
                                                        <td className="py-2.5 text-right text-slate-900 tabular-nums">
                                                            {formatCurrency(
                                                                cat.amount,
                                                                {
                                                                    showDecimals:
                                                                        true,
                                                                }
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 text-right text-slate-500 tabular-nums">
                                                            {cat.percentage.toFixed(
                                                                1
                                                            )}
                                                            %
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
                                <h3 className="text-base font-semibold text-slate-900">
                                    Recorded Transactions ({monthName})
                                </h3>
                                {expenses.length === 0 ? (
                                    <p className="mt-4 text-sm text-slate-500">
                                        No transactions recorded for this month.
                                    </p>
                                ) : (
                                    <div className="mt-4 max-h-72 overflow-y-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                                                    <th className="py-2.5 text-left font-medium">
                                                        Description
                                                    </th>
                                                    <th className="py-2.5 text-left font-medium">
                                                        Date
                                                    </th>
                                                    <th className="py-2.5 text-right font-medium">
                                                        Amount
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {expenses.map((exp) => (
                                                    <tr key={exp.id}>
                                                        <td className="py-2.5 font-medium text-slate-800">
                                                            {exp.title}
                                                        </td>
                                                        <td className="py-2.5 text-xs text-slate-500">
                                                            {formatDate(
                                                                exp.expense_date
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 text-right font-medium text-slate-900 tabular-nums">
                                                            {formatCurrency(
                                                                exp.amount,
                                                                {
                                                                    showDecimals:
                                                                        true,
                                                                }
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
