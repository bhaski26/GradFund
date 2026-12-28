import { useMemo, useState } from "react";
import { Calendar, Layers, Wallet } from "lucide-react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import IncomeForm from "@/components/income/IncomeForm";
import IncomeTable from "@/components/income/IncomeTable";
import MetricCard from "@/components/dashboard/MetricCard";

import { MONTHS } from "@/constants/categories";
import { useIncome } from "@/hooks/useIncome";
import type { Income } from "@/types/income";
import { formatCurrency } from "@/utils/formatCurrency";

export default function IncomePage() {
    const {
        income,
        loading,
        mutating,
        error,
        addIncome,
        editIncome,
        removeIncome,
    } = useIncome();

    const [selectedIncome, setSelectedIncome] = useState<Income | null>(null);

    const stats = useMemo(() => {
        const today = new Date();
        const curMonth = MONTHS[today.getMonth()];
        const curYear = today.getFullYear();

        const totalAll = income.reduce((sum, item) => sum + item.amount, 0);
        const currentMonthTotal = income
            .filter((item) => item.month === curMonth && item.year === curYear)
            .reduce((sum, item) => sum + item.amount, 0);

        return {
            totalAll,
            currentMonthTotal,
            count: income.length,
            curMonthLabel: `${curMonth} ${curYear}`,
        };
    }, [income]);

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-3">
                    <MetricCard
                        title={`Income (${stats.curMonthLabel})`}
                        value={formatCurrency(stats.currentMonthTotal)}
                        icon={<Calendar className="h-4 w-4" />}
                        iconBgClass="bg-emerald-50"
                        iconColorClass="text-emerald-600"
                    />
                    <MetricCard
                        title="Total Recorded Income"
                        value={formatCurrency(stats.totalAll)}
                        icon={<Wallet className="h-4 w-4" />}
                        iconBgClass="bg-slate-100"
                        iconColorClass="text-slate-700"
                    />
                    <MetricCard
                        title="Income Entries"
                        value={String(stats.count)}
                        icon={<Layers className="h-4 w-4" />}
                        iconBgClass="bg-indigo-50"
                        iconColorClass="text-indigo-600"
                    />
                </div>

                <IncomeForm
                    editingIncome={selectedIncome}
                    onCancelEdit={() => setSelectedIncome(null)}
                    onAdd={addIncome}
                    onEdit={editIncome}
                    loading={mutating}
                    error={error}
                />

                <IncomeTable
                    income={income}
                    loading={loading}
                    mutating={mutating}
                    onEdit={(item) => setSelectedIncome(item)}
                    onDelete={async (id) => {
                        await removeIncome(id);
                        if (selectedIncome?.id === id) {
                            setSelectedIncome(null);
                        }
                    }}
                />
            </div>
        </DashboardLayout>
    );
}
