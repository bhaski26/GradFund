import { Link } from "react-router-dom";
import { ArrowRight, Receipt } from "lucide-react";

import type { Expense } from "@/types/expense";
import { getCategoryMeta } from "@/constants/categories";
import { formatCurrency, formatDate } from "@/utils/formatCurrency";

interface RecentTransactionsProps {
    expenses: Expense[];
}

export default function RecentTransactions({
    expenses,
}: RecentTransactionsProps) {
    return (
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-base font-semibold text-slate-900">
                        Recent Transactions
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Latest recorded expenses for this period
                    </p>
                </div>

                <Link
                    to="/expenses"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                    View all
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            {expenses.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-10 text-center">
                    <Receipt className="h-8 w-8 text-slate-300" />
                    <p className="mt-2.5 text-sm font-medium text-slate-700">
                        No transactions yet
                    </p>
                    <Link
                        to="/expenses"
                        className="mt-2 text-xs font-medium text-slate-900 underline-offset-4 hover:underline"
                    >
                        Add your first expense
                    </Link>
                </div>
            ) : (
                <div className="mt-4 divide-y divide-slate-100">
                    {expenses.map((expense) => {
                        const meta = getCategoryMeta(expense.category);
                        return (
                            <div
                                key={expense.id}
                                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                            >
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-slate-900">
                                        {expense.title}
                                    </p>
                                    <div className="mt-1 flex items-center gap-2">
                                        <span
                                            className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                                        >
                                            {meta.label}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            {formatDate(expense.expense_date)}
                                        </span>
                                    </div>
                                </div>

                                <span className="shrink-0 text-sm font-semibold text-slate-900 tabular-nums">
                                    {formatCurrency(expense.amount, {
                                        showDecimals: true,
                                    })}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
