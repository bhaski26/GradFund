import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { formatCurrency } from "@/utils/formatCurrency";

interface BudgetProgressProps {
    monthlyLimit: number;
    totalExpenses: number;
    remainingBudget: number;
    usagePercentage: number;
    budgetStatus: string;
}

export default function BudgetProgress({
    monthlyLimit,
    totalExpenses,
    remainingBudget,
    usagePercentage,
    budgetStatus,
}: BudgetProgressProps) {
    const isNotSet = monthlyLimit <= 0;
    const isOver = !isNotSet && usagePercentage > 100;
    const isNear = !isNotSet && usagePercentage >= 80 && usagePercentage <= 100;
    const clampedWidth = isNotSet
        ? 0
        : Math.max(0, Math.min(100, usagePercentage));

    const barColor = isOver
        ? "bg-rose-500"
        : isNear
          ? "bg-amber-500"
          : "bg-emerald-500";

    const statusBadge = isNotSet
        ? "bg-slate-100 text-slate-700"
        : isOver
          ? "bg-rose-50 text-rose-700"
          : isNear
            ? "bg-amber-50 text-amber-700"
            : "bg-emerald-50 text-emerald-700";

    return (
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h3 className="text-base font-semibold text-slate-900">
                            Monthly Budget
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-500">
                            {isNotSet
                                ? "No spending limit configured for this month"
                                : isOver
                                  ? `Exceeded by ${formatCurrency(Math.abs(remainingBudget))}`
                                  : `${formatCurrency(remainingBudget)} remaining`}
                        </p>
                    </div>

                    <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusBadge}`}
                    >
                        {budgetStatus}
                    </span>
                </div>

                {isNotSet ? (
                    <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-4">
                        <p className="text-sm text-slate-600">
                            Set a monthly spending limit to track budget usage
                            and receive timely alerts before overspending.
                        </p>
                        <Link
                            to="/budget"
                            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 hover:underline"
                        >
                            Configure monthly budget
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                ) : (
                    <div className="mt-6 space-y-3">
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                                style={{ width: `${clampedWidth}%` }}
                            />
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-500">
                            <span className="tabular-nums">
                                Spent:{" "}
                                <strong className="font-semibold text-slate-800">
                                    {formatCurrency(totalExpenses)}
                                </strong>
                            </span>
                            <span className="tabular-nums">
                                Limit:{" "}
                                <strong className="font-semibold text-slate-800">
                                    {formatCurrency(monthlyLimit)}
                                </strong>
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {!isNotSet && (
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                    <span className="text-slate-500">Budget utilization</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                        {usagePercentage.toFixed(1)}%
                    </span>
                </div>
            )}
        </div>
    );
}
