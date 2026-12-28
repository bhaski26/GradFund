import { useState } from "react";
import { Pencil, PiggyBank, Trash2 } from "lucide-react";

import type { Budget } from "@/types/budget";
import type { BudgetPerformanceItem } from "@/services/analytics";
import { formatCurrency } from "@/utils/formatCurrency";
import { Button } from "@/components/ui/button";
import DeleteBudgetDialog from "./DeleteBudgetDialog";

interface BudgetTableProps {
    budgets: Budget[];
    performance: BudgetPerformanceItem[];
    loading: boolean;
    mutating: boolean;
    onEdit: (budget: Budget) => void;
    onDelete: (id: number) => Promise<void>;
}

export default function BudgetTable({
    budgets,
    performance,
    loading,
    mutating,
    onEdit,
    onDelete,
}: BudgetTableProps) {
    const [deleteTarget, setDeleteTarget] = useState<Budget | null>(null);

    const perfMap = new Map<string, BudgetPerformanceItem>();
    for (const item of performance) {
        perfMap.set(`${item.month}-${item.year}`, item);
    }

    if (loading && budgets.length === 0) {
        return (
            <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-6 animate-pulse">
                <div className="h-12 rounded-lg bg-slate-100" />
                <div className="h-12 rounded-lg bg-slate-100" />
            </div>
        );
    }

    if (!loading && budgets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <PiggyBank className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900">
                    No monthly budgets configured yet
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                    Create a monthly spending limit above to start tracking
                    utilization across months.
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs">
                <div className="border-b border-slate-200/80 px-5 py-4">
                    <h3 className="text-base font-semibold text-slate-900">
                        Monthly Budgets & Utilization
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Historical and current monthly limits paired with actual
                        recorded spending.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-sm">
                        <thead className="border-b border-slate-200/80 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3 text-left font-medium">
                                    Period
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Limit
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Spent
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Remaining
                                </th>
                                <th className="px-5 py-3 text-left font-medium">
                                    Usage
                                </th>
                                <th className="px-5 py-3 text-left font-medium">
                                    Status
                                </th>
                                <th className="px-5 py-3 text-right font-medium">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {budgets.map((budget) => {
                                const perf = perfMap.get(
                                    `${budget.month}-${budget.year}`
                                );
                                const isNotSet = budget.monthly_limit <= 0;
                                const spent = perf?.total_expenses ?? 0;
                                const remaining =
                                    perf?.remaining ??
                                    budget.monthly_limit - spent;
                                const usagePct = perf?.usage_percentage ?? 0;
                                const status = isNotSet
                                    ? "Budget Not Set"
                                    : perf?.status ?? "Configured";

                                const badgeClass = isNotSet
                                    ? "bg-slate-100 text-slate-700"
                                    : status === "Over Budget"
                                      ? "bg-rose-50 text-rose-700"
                                      : status === "Near Budget Limit"
                                        ? "bg-amber-50 text-amber-700"
                                        : "bg-emerald-50 text-emerald-700";

                                const barClass =
                                    status === "Over Budget"
                                        ? "bg-rose-500"
                                        : status === "Near Budget Limit"
                                          ? "bg-amber-500"
                                          : "bg-emerald-500";

                                return (
                                    <tr
                                        key={budget.id}
                                        className="transition-colors hover:bg-slate-50/70"
                                    >
                                        <td className="px-5 py-3.5 font-medium text-slate-900">
                                            {budget.month} {budget.year}
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                                            {isNotSet
                                                ? "₹0 (Not set)"
                                                : formatCurrency(
                                                      budget.monthly_limit
                                                  )}
                                        </td>

                                        <td className="px-5 py-3.5 text-right text-slate-700 tabular-nums">
                                            {formatCurrency(spent)}
                                        </td>

                                        <td
                                            className={`px-5 py-3.5 text-right font-medium tabular-nums ${
                                                isNotSet
                                                    ? "text-slate-400"
                                                    : remaining < 0
                                                      ? "text-rose-600"
                                                      : "text-emerald-700"
                                            }`}
                                        >
                                            {isNotSet
                                                ? "—"
                                                : formatCurrency(remaining)}
                                        </td>

                                        <td className="px-5 py-3.5">
                                            {isNotSet ? (
                                                <span className="text-xs text-slate-400">
                                                    —
                                                </span>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                                                        <div
                                                            className={`h-full rounded-full ${barClass}`}
                                                            style={{
                                                                width: `${Math.min(100, Math.max(0, usagePct))}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="text-xs font-medium text-slate-600 tabular-nums">
                                                        {usagePct.toFixed(0)}%
                                                    </span>
                                                </div>
                                            )}
                                        </td>

                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
                                            >
                                                {status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-3.5">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 gap-1.5 px-2.5 text-xs"
                                                    onClick={() =>
                                                        onEdit(budget)
                                                    }
                                                >
                                                    <Pencil className="h-3 w-3" />
                                                    {isNotSet
                                                        ? "Configure"
                                                        : "Edit"}
                                                </Button>

                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    aria-label={`Delete ${budget.month} ${budget.year} budget`}
                                                    className="h-8 w-8 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                                    onClick={() =>
                                                        setDeleteTarget(budget)
                                                    }
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <DeleteBudgetDialog
                open={deleteTarget !== null}
                label={
                    deleteTarget
                        ? `${deleteTarget.month} ${deleteTarget.year}`
                        : undefined
                }
                loading={mutating}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={async () => {
                    if (!deleteTarget) return;
                    try {
                        await onDelete(deleteTarget.id);
                        setDeleteTarget(null);
                    } catch {
                        // Error toast handled by hook
                    }
                }}
            />
        </>
    );
}
