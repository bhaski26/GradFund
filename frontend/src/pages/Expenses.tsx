import { useMemo, useState } from "react";
import { Calculator, Hash, Receipt, Tag } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import ExpenseForm from "@/components/expenses/ExpenseForm";
import ExpenseTable from "@/components/expenses/ExpenseTable";
import MetricCard from "@/components/dashboard/MetricCard";

import { MONTHS, getCategoryMeta } from "@/constants/categories";
import { useExpenses } from "@/hooks/useExpenses";
import type { Expense } from "@/types/expense";
import { formatCurrency } from "@/utils/formatCurrency";

export default function ExpensesPage() {
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    const [selectedPeriod, setSelectedPeriod] = useState<{
        month: number;
        year: number;
    } | null>({
        month: currentMonth,
        year: currentYear,
    });

    const {
        expenses,
        loading,
        mutating,
        error,
        addExpense,
        editExpense,
        removeExpense,
    } = useExpenses(selectedPeriod?.month, selectedPeriod?.year);

    const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

    function handlePeriodChange(value: string) {
        if (value === "overall") {
            setSelectedPeriod(null);
            return;
        }
        const [month, year] = value.split("-").map(Number);
        setSelectedPeriod({ month, year });
    }

    const selectedValue = selectedPeriod
        ? `${selectedPeriod.month}-${selectedPeriod.year}`
        : "overall";

    const periodOptions = Array.from({ length: 12 }, (_, index) => {
        const d = new Date(currentYear, currentMonth - 1 - index, 1);
        return {
            month: d.getMonth() + 1,
            year: d.getFullYear(),
            label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
        };
    });

    const summary = useMemo(() => {
        const total = expenses.reduce((sum, item) => sum + item.amount, 0);
        const count = expenses.length;
        const avg = count > 0 ? total / count : 0;

        const byCategory = new Map<string, number>();
        for (const item of expenses) {
            byCategory.set(
                item.category,
                (byCategory.get(item.category) ?? 0) + item.amount
            );
        }

        let topCat = "None";
        let topAmt = 0;
        for (const [cat, amt] of byCategory.entries()) {
            if (amt > topAmt) {
                topAmt = amt;
                topCat = getCategoryMeta(cat).label;
            }
        }

        return { total, count, avg, topCat };
    }, [expenses]);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Period Filter Header */}
                <div className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-slate-900">
                            Expense Period
                        </h2>
                        <p className="text-sm text-slate-500">
                            Switch between monthly views or inspect all
                            historical transactions.
                        </p>
                    </div>

                    <select
                        aria-label="Select expense period"
                        value={selectedValue}
                        onChange={(e) => handlePeriodChange(e.target.value)}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                    >
                        {periodOptions.map((period) => (
                            <option
                                key={`${period.month}-${period.year}`}
                                value={`${period.month}-${period.year}`}
                            >
                                {period.label}
                            </option>
                        ))}
                        <option value="overall">All time (Overall)</option>
                    </select>
                </div>

                {/* Summary Strip */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard
                        title="Total Spent"
                        value={formatCurrency(summary.total)}
                        icon={<Receipt className="h-4 w-4" />}
                        iconBgClass="bg-amber-50"
                        iconColorClass="text-amber-600"
                    />
                    <MetricCard
                        title="Transactions"
                        value={String(summary.count)}
                        icon={<Hash className="h-4 w-4" />}
                        iconBgClass="bg-slate-100"
                        iconColorClass="text-slate-700"
                    />
                    <MetricCard
                        title="Average Expense"
                        value={formatCurrency(summary.avg)}
                        icon={<Calculator className="h-4 w-4" />}
                        iconBgClass="bg-indigo-50"
                        iconColorClass="text-indigo-600"
                    />
                    <MetricCard
                        title="Top Category"
                        value={summary.topCat}
                        icon={<Tag className="h-4 w-4" />}
                        iconBgClass="bg-teal-50"
                        iconColorClass="text-teal-600"
                    />
                </div>

                <ExpenseForm
                    editingExpense={selectedExpense}
                    onCancelEdit={() => setSelectedExpense(null)}
                    onAdd={addExpense}
                    onEdit={editExpense}
                    loading={mutating}
                    error={error}
                />

                <ExpenseTable
                    expenses={expenses}
                    loading={loading}
                    mutating={mutating}
                    onEdit={(item) => setSelectedExpense(item)}
                    onDelete={async (id) => {
                        await removeExpense(id);
                        if (selectedExpense?.id === id) {
                            setSelectedExpense(null);
                        }
                    }}
                />
            </div>
        </DashboardLayout>
    );
}
