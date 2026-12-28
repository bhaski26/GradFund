import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Circle } from "lucide-react";

import { MONTHS } from "@/constants/categories";
import { useAuth } from "@/hooks/useAuth";

interface DashboardHeaderProps {
    selectedMonth: number;
    selectedYear: number;
    onMonthChange: (month: number, year: number) => void;
    monthlyLimit: number;
    totalIncome: number;
    totalExpenses: number;
    budgetStatus: string;
}

export default function DashboardHeader({
    selectedMonth,
    selectedYear,
    onMonthChange,
    monthlyLimit,
    totalIncome,
    totalExpenses,
    budgetStatus,
}: DashboardHeaderProps) {
    const { user } = useAuth();
    const firstName = user?.full_name?.split(" ")[0] || "there";

    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    const periodOptions = Array.from({ length: 12 }, (_, index) => {
        const d = new Date(currentYear, currentMonth - 1 - index, 1);
        return {
            month: d.getMonth() + 1,
            year: d.getFullYear(),
            label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
        };
    });

    const isUnconfigured =
        monthlyLimit <= 0 || (totalIncome === 0 && totalExpenses === 0);

    const steps = [
        {
            label: "Set your monthly budget",
            done: monthlyLimit > 0,
            href: "/budget",
        },
        {
            label: "Add monthly income",
            done: totalIncome > 0,
            href: "/income",
        },
        {
            label: "Record your first expense",
            done: totalExpenses > 0,
            href: "/expenses",
        },
    ];

    const badgeClasses =
        budgetStatus === "Over Budget"
            ? "border-rose-200 bg-rose-50 text-rose-700"
            : budgetStatus === "Near Budget Limit"
              ? "border-amber-200 bg-amber-50 text-amber-700"
              : budgetStatus === "Within Budget"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-slate-100 text-slate-700";

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-4 rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                            Welcome back, {firstName}
                        </h2>
                        <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeClasses}`}
                        >
                            {budgetStatus}
                        </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                        Financial overview for{" "}
                        <span className="font-medium text-slate-700">
                            {MONTHS[selectedMonth - 1]} {selectedYear}
                        </span>
                        .
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <label
                        htmlFor="dashboard-period"
                        className="text-xs font-medium text-slate-500"
                    >
                        Period
                    </label>
                    <select
                        id="dashboard-period"
                        value={`${selectedMonth}-${selectedYear}`}
                        onChange={(e) => {
                            const [m, y] = e.target.value.split("-").map(Number);
                            onMonthChange(m, y);
                        }}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                    >
                        {periodOptions.map((opt) => (
                            <option
                                key={`${opt.month}-${opt.year}`}
                                value={`${opt.month}-${opt.year}`}
                            >
                                {opt.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {isUnconfigured && (
                <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-5">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Complete your monthly financial setup
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-600">
                                Your current-month budget starts at ₹0. Configure
                                your numbers to unlock full tracking and scoring.
                            </p>
                        </div>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {steps.map((step) => (
                            <Link
                                key={step.label}
                                to={step.href}
                                className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm transition hover:border-slate-300 hover:bg-slate-50"
                            >
                                <span className="flex items-center gap-2.5 font-medium text-slate-800">
                                    {step.done ? (
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                    ) : (
                                        <Circle className="h-4 w-4 shrink-0 text-slate-300" />
                                    )}
                                    <span
                                        className={
                                            step.done
                                                ? "text-slate-400 line-through"
                                                : ""
                                        }
                                    >
                                        {step.label}
                                    </span>
                                </span>
                                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
