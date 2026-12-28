import { useMemo, useState } from "react";
import { AlertCircle, PiggyBank } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import BudgetForm from "@/components/budget/BudgetForm";
import BudgetTable from "@/components/budget/BudgetTable";
import { Button } from "@/components/ui/button";

import { MONTHS } from "@/constants/categories";
import { useBudget } from "@/hooks/useBudget";
import type { Budget, UpdateBudgetRequest } from "@/types/budget";

export default function BudgetPage() {
    const {
        budgets,
        performance,
        loading,
        mutating,
        error,
        addBudget,
        editBudget,
        removeBudget,
    } = useBudget();

    const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

    const currentMonthZeroBudget = useMemo(() => {
        const today = new Date();
        const curMonth = MONTHS[today.getMonth()];
        const curYear = today.getFullYear();

        return (
            budgets.find(
                (b) =>
                    b.month === curMonth &&
                    b.year === curYear &&
                    b.monthly_limit <= 0
            ) ?? null
        );
    }, [budgets]);

    async function handleEditBudget(id: number, data: UpdateBudgetRequest) {
        await editBudget(id, data);
        setEditingBudget(null);
    }

    async function handleDeleteBudget(id: number) {
        await removeBudget(id);
        if (editingBudget?.id === id) {
            setEditingBudget(null);
        }
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {currentMonthZeroBudget &&
                    editingBudget?.id !== currentMonthZeroBudget.id && (
                        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">
                                        {currentMonthZeroBudget.month}{" "}
                                        {currentMonthZeroBudget.year} budget is
                                        currently ₹0
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-600">
                                        Your monthly budget starts at ₹0 so you
                                        stay in control. Configure your target
                                        limit now.
                                    </p>
                                </div>
                            </div>

                            <Button
                                type="button"
                                size="sm"
                                className="shrink-0 gap-1.5 bg-slate-900 text-white hover:bg-slate-800"
                                onClick={() =>
                                    setEditingBudget(currentMonthZeroBudget)
                                }
                            >
                                <PiggyBank className="h-4 w-4" />
                                Set{" "}
                                {currentMonthZeroBudget.month} budget
                            </Button>
                        </div>
                    )}

                <BudgetForm
                    editingBudget={editingBudget}
                    onCancelEdit={() => setEditingBudget(null)}
                    onAdd={addBudget}
                    onEdit={handleEditBudget}
                    loading={mutating}
                    error={error}
                />

                <BudgetTable
                    budgets={budgets}
                    performance={performance}
                    loading={loading}
                    mutating={mutating}
                    onEdit={(budget) => setEditingBudget(budget)}
                    onDelete={handleDeleteBudget}
                />
            </div>
        </DashboardLayout>
    );
}
