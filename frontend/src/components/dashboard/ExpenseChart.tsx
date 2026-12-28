import { Link } from "react-router-dom";
import { ArrowRight, PieChart } from "lucide-react";

import type { CategoryBreakdownItem } from "@/services/analytics";
import { getCategoryMeta } from "@/constants/categories";
import { formatCurrency } from "@/utils/formatCurrency";

interface ExpenseChartProps {
    categories: CategoryBreakdownItem[];
}

export default function ExpenseChart({ categories }: ExpenseChartProps) {
    const total = categories.reduce((acc, item) => acc + item.amount, 0);

    // Build SVG donut segments
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    let cumulativeOffset = 0;

    return (
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-base font-semibold text-slate-900">
                        Expense Distribution
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Category breakdown for the selected month
                    </p>
                </div>

                <Link
                    to="/analytics"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                    Analytics
                    <ArrowRight className="h-3.5 w-3.5" />
                </Link>
            </div>

            {categories.length === 0 ? (
                <div className="mt-6 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 py-10 text-center">
                    <PieChart className="h-8 w-8 text-slate-300" />
                    <p className="mt-2.5 text-sm font-medium text-slate-700">
                        No expenses recorded yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        Record expenses to visualize your spending categories.
                    </p>
                </div>
            ) : (
                <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                    <div className="relative h-36 w-36 shrink-0">
                        <svg
                            viewBox="0 0 140 140"
                            className="h-full w-full -rotate-90"
                            role="img"
                            aria-label="Expense category distribution chart"
                        >
                            <circle
                                cx="70"
                                cy="70"
                                r={radius}
                                fill="none"
                                stroke="#f1f5f9"
                                strokeWidth="18"
                            />
                            {categories.map((item) => {
                                const meta = getCategoryMeta(item.category);
                                const dashLength =
                                    (item.percentage / 100) * circumference;
                                const offset = -cumulativeOffset;
                                cumulativeOffset += dashLength;

                                return (
                                    <circle
                                        key={item.category}
                                        cx="70"
                                        cy="70"
                                        r={radius}
                                        fill="none"
                                        stroke={meta.color}
                                        strokeWidth="18"
                                        strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                                        strokeDashoffset={offset}
                                    />
                                );
                            })}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                                Total
                            </span>
                            <span className="mt-0.5 text-xs font-semibold text-slate-900 tabular-nums">
                                {formatCurrency(total)}
                            </span>
                        </div>
                    </div>

                    <div className="w-full flex-1 space-y-2.5">
                        {categories.map((item) => {
                            const meta = getCategoryMeta(item.category);
                            return (
                                <div key={item.category} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="flex items-center gap-2 font-medium text-slate-700">
                                            <span
                                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                                style={{
                                                    backgroundColor: meta.color,
                                                }}
                                            />
                                            {meta.label}
                                        </span>
                                        <span className="text-slate-600 tabular-nums">
                                            <strong className="font-semibold text-slate-900">
                                                {formatCurrency(item.amount)}
                                            </strong>{" "}
                                            ({item.percentage.toFixed(1)}%)
                                        </span>
                                    </div>
                                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${Math.min(100, item.percentage)}%`,
                                                backgroundColor: meta.color,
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
    );
}
