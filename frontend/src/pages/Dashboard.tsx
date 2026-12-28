import { useState } from "react";
import { Activity, PiggyBank, Receipt, Wallet } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import MetricCard from "@/components/dashboard/MetricCard";
import BudgetProgress from "@/components/dashboard/BudgetProgress";
import SavingsRateCard from "@/components/dashboard/SavingsRateCard";
import ExpenseChart from "@/components/dashboard/ExpenseChart";
import RecentTransactions from "@/components/dashboard/RecentTransactions";
import AIInsightCard from "@/components/dashboard/AIInsightCard";
import DashboardSkeleton from "@/components/dashboard/DashboardSkeleton";
import DashboardError from "@/components/dashboard/DashboardError";

import { useDashboard } from "@/hooks/useDashboard";
import { formatCurrency } from "@/utils/formatCurrency";

export default function Dashboard() {
    const today = new Date();
    const [period, setPeriod] = useState({
        month: today.getMonth() + 1,
        year: today.getFullYear(),
    });

    const { data, categories, recentExpenses, loading, error, refresh } =
        useDashboard(period.month, period.year);

    return (
        <DashboardLayout>
            {loading ? (
                <DashboardSkeleton />
            ) : error || !data ? (
                <DashboardError message={error} onRetry={refresh} />
            ) : (
                <div className="space-y-6">
                    <DashboardHeader
                        selectedMonth={period.month}
                        selectedYear={period.year}
                        onMonthChange={(month, year) =>
                            setPeriod({ month, year })
                        }
                        monthlyLimit={data.monthly_limit}
                        totalIncome={data.total_income}
                        totalExpenses={data.total_expenses}
                        budgetStatus={data.budget_status}
                    />

                    {/* Key Metrics */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <MetricCard
                            title="Total Income"
                            value={formatCurrency(data.total_income)}
                            subtitle="Recorded for selected month"
                            icon={<Wallet className="h-4 w-4" />}
                            iconBgClass="bg-emerald-50"
                            iconColorClass="text-emerald-600"
                        />

                        <MetricCard
                            title="Total Expenses"
                            value={formatCurrency(data.total_expenses)}
                            subtitle={
                                data.monthly_limit > 0
                                    ? `${data.usage_percentage.toFixed(1)}% of monthly budget`
                                    : "Monthly budget not set"
                            }
                            icon={<Receipt className="h-4 w-4" />}
                            iconBgClass="bg-amber-50"
                            iconColorClass="text-amber-600"
                        />

                        <MetricCard
                            title="Net Savings"
                            value={formatCurrency(data.net_savings)}
                            subtitle={`Savings rate: ${data.savings_rate.toFixed(1)}%`}
                            icon={<PiggyBank className="h-4 w-4" />}
                            iconBgClass="bg-indigo-50"
                            iconColorClass="text-indigo-600"
                        />

                        <MetricCard
                            title="Financial Health Score"
                            value={`${data.health_score} / 100`}
                            subtitle="Savings 40% · Budget 35% · Margin 25%"
                            icon={<Activity className="h-4 w-4" />}
                            iconBgClass="bg-slate-100"
                            iconColorClass="text-slate-700"
                            progressValue={data.health_score}
                        />
                    </div>

                    {/* Budget & Savings */}
                    <div className="grid gap-6 lg:grid-cols-2">
                        <BudgetProgress
                            monthlyLimit={data.monthly_limit}
                            totalExpenses={data.total_expenses}
                            remainingBudget={data.remaining_budget}
                            usagePercentage={data.usage_percentage}
                            budgetStatus={data.budget_status}
                        />

                        <SavingsRateCard
                            totalIncome={data.total_income}
                            totalExpenses={data.total_expenses}
                            netSavings={data.net_savings}
                            savingsRate={data.savings_rate}
                        />
                    </div>

                    {/* Category Distribution & Recent Transactions */}
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ExpenseChart categories={categories} />
                        <RecentTransactions expenses={recentExpenses} />
                    </div>

                    {/* AI Insight Banner */}
                    <AIInsightCard message={data.message} />
                </div>
            )}
        </DashboardLayout>
    );
}
