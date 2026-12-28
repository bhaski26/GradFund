import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { MONTHS } from "@/constants/categories";
import { incomeSchema, type IncomeFormData } from "@/schemas/incomeSchema";
import type {
    Income,
    CreateIncomeRequest,
    UpdateIncomeRequest,
} from "@/types/income";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface IncomeFormProps {
    editingIncome?: Income | null;
    onCancelEdit?: () => void;
    onAdd: (data: CreateIncomeRequest) => Promise<void>;
    onEdit: (id: number, data: UpdateIncomeRequest) => Promise<void>;
    loading: boolean;
    error: string;
}

type IncomeFormInput = z.input<typeof incomeSchema>;

function getDefaultValues(): IncomeFormInput {
    const today = new Date();
    return {
        source: "",
        amount: "",
        month: MONTHS[today.getMonth()],
        year: today.getFullYear(),
    };
}

export default function IncomeForm({
    editingIncome = null,
    onCancelEdit,
    onAdd,
    onEdit,
    loading,
    error,
}: IncomeFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<IncomeFormInput, unknown, IncomeFormData>({
        resolver: zodResolver(incomeSchema),
        defaultValues: getDefaultValues(),
    });

    useEffect(() => {
        if (editingIncome) {
            reset({
                source: editingIncome.source,
                amount: editingIncome.amount,
                month: editingIncome.month,
                year: editingIncome.year,
            });
        } else {
            reset(getDefaultValues());
        }
    }, [editingIncome, reset]);

    async function onSubmit(data: IncomeFormData) {
        try {
            if (editingIncome) {
                await onEdit(editingIncome.id, data);
                onCancelEdit?.();
                return;
            }

            await onAdd(data);
            reset(getDefaultValues());
        } catch {
            // Error toast and inline message handled by hook; keep user input intact
        }
    }

    const isEditing = editingIncome !== null;

    return (
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-900">
                    {isEditing ? "Edit Income Record" : "Add Income"}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                    {isEditing
                        ? "Update the selected monthly income entry."
                        : "Record salary, stipend, freelance, or allowance income."}
                </p>
            </div>

            {error && (
                <div
                    role="alert"
                    className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                >
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
                <div>
                    <Label htmlFor="income-source" className="text-slate-700">
                        Income Source
                    </Label>
                    <Input
                        id="income-source"
                        placeholder="e.g. Internship Stipend"
                        className="mt-1.5 h-10"
                        {...register("source")}
                    />
                    {errors.source && (
                        <p className="mt-1 text-xs text-rose-600">
                            {errors.source.message}
                        </p>
                    )}
                </div>

                <div>
                    <Label htmlFor="income-amount" className="text-slate-700">
                        Amount (₹)
                    </Label>
                    <Input
                        id="income-amount"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g. 25000"
                        className="mt-1.5 h-10"
                        {...register("amount")}
                    />
                    {errors.amount && (
                        <p className="mt-1 text-xs text-rose-600">
                            {errors.amount.message}
                        </p>
                    )}
                </div>

                <div>
                    <Label htmlFor="income-month" className="text-slate-700">
                        Month
                    </Label>
                    <select
                        id="income-month"
                        className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                        {...register("month")}
                    >
                        <option value="">Select month</option>
                        {MONTHS.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>
                    {errors.month && (
                        <p className="mt-1 text-xs text-rose-600">
                            {errors.month.message}
                        </p>
                    )}
                </div>

                <div>
                    <Label htmlFor="income-year" className="text-slate-700">
                        Year
                    </Label>
                    <Input
                        id="income-year"
                        type="number"
                        min={2000}
                        max={2100}
                        className="mt-1.5 h-10"
                        {...register("year")}
                    />
                    {errors.year && (
                        <p className="mt-1 text-xs text-rose-600">
                            {errors.year.message}
                        </p>
                    )}
                </div>

                <div className="flex items-center gap-2.5 sm:col-span-2 lg:col-span-4">
                    <Button
                        type="submit"
                        className="h-10 bg-slate-900 px-5 text-white hover:bg-slate-800"
                        disabled={loading}
                    >
                        {loading
                            ? "Saving..."
                            : isEditing
                              ? "Update Income"
                              : "Add Income"}
                    </Button>

                    {isEditing && (
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10"
                            onClick={() => {
                                reset(getDefaultValues());
                                onCancelEdit?.();
                            }}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                    )}
                </div>
            </form>
        </div>
    );
}
