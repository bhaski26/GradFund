import { formatCurrency } from "@/utils/formatCurrency";

interface SavingsRateCardProps {
    totalIncome: number;
    totalExpenses: number;
    netSavings: number;
    savingsRate: number;
}

export default function SavingsRateCard({
    totalIncome,
    totalExpenses,
    netSavings,
    savingsRate,
}: SavingsRateCardProps) {
    const clampedRate = Math.max(0, Math.min(100, savingsRate));
    const hasIncome = totalIncome > 0;

    return (
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h3 className="text-base font-semibold text-slate-900">
                            Savings Overview
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-500">
                            {hasIncome
                                ? "Percentage of monthly income retained after expenses"
                                : "Add income for this month to calculate your savings rate"}
                        </p>
                    </div>
                    <span className="text-xl font-semibold text-slate-900 tabular-nums">
                        {savingsRate.toFixed(1)}%
                    </span>
                </div>

                <div className="mt-6 space-y-3">
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${
                                netSavings < 0
                                    ? "bg-rose-500"
                                    : "bg-indigo-600"
                            }`}
                            style={{ width: `${clampedRate}%` }}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Income</p>
                            <p className="mt-1 text-sm font-semibold text-emerald-700 tabular-nums">
                                {formatCurrency(totalIncome)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">Expenses</p>
                            <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                                {formatCurrency(totalExpenses)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                <span className="text-slate-500">Net savings</span>
                <span
                    className={`font-semibold tabular-nums ${
                        netSavings < 0 ? "text-rose-600" : "text-emerald-700"
                    }`}
                >
                    {formatCurrency(netSavings)}
                </span>
            </div>
        </div>
    );
}
