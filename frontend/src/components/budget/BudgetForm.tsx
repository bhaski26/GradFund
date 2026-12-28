import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { MONTHS } from "@/constants/categories";
import { budgetSchema, type BudgetFormData } from "@/schemas/budgetSchema";
import type {
    Budget,
    CreateBudgetRequest,
    UpdateBudgetRequest,
} from "@/types/budget";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BudgetFormProps {
    editingBudget?: Budget | null;
    onCancelEdit?: () => void;
    onAdd: (data: CreateBudgetRequest) => Promise<void>;
    onEdit: (id: number, data: UpdateBudgetRequest) => Promise<void>;
    loading: boolean;
    error: string;
}

type BudgetFormInput = z.input<typeof budgetSchema>;

function getDefaultValues(): BudgetFormInput {
    const today = new Date();
    return {
        monthly_limit: "",
        month: MONTHS[today.getMonth()],
        year: today.getFullYear(),
    };
}

export default function BudgetForm({
    editingBudget = null,
    onCancelEdit,
    onAdd,
    onEdit,
    loading,
    error,
}: BudgetFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<BudgetFormInput, unknown, BudgetFormData>({
        resolver: zodResolver(budgetSchema),
        defaultValues: getDefaultValues(),
    });

    useEffect(() => {
        if (editingBudget) {
            reset({
                monthly_limit:
                    editingBudget.monthly_limit > 0
                        ? editingBudget.monthly_limit
                        : "",
                month: editingBudget.month,
                year: editingBudget.year,
            });
        } else {
            reset(getDefaultValues());
        }
    }, [editingBudget, reset]);

    async function onSubmit(data: BudgetFormData) {
        try {
            if (editingBudget) {
                await onEdit(editingBudget.id, data);
                return;
            }

            await onAdd(data);
            reset(getDefaultValues());
        } catch {
            // Keep input fields intact when server returns an error
        }
    }

    const isEditing = editingBudget !== null;
    const isConfiguringZero = isEditing && editingBudget.monthly_limit <= 0;

    return (
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-900">
                    {isConfiguringZero
                        ? `Configure Budget for ${editingBudget.month} ${editingBudget.year}`
                        : isEditing
                          ? `Edit Budget (${editingBudget.month} ${editingBudget.year})`
                          : "Create Monthly Budget"}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                    {isConfiguringZero
                        ? "Enter the maximum spending limit you want to stay within this month."
                        : isEditing
                          ? "Adjust your spending limit without affecting historical months."
                          : "Define a monthly spending limit for any upcoming or historical month."}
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
                className="grid gap-4 sm:grid-cols-3"
            >
                <div>
                    <Label htmlFor="budget-limit" className="text-slate-700">
                        Monthly Limit (₹)
                    </Label>
                    <Input
                        id="budget-limit"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g. 25000"
                        className="mt-1.5 h-10"
                        {...register("monthly_limit")}
                    />
                    {errors.monthly_limit && (
                        <p className="mt-1 text-xs text-rose-600">
                            {errors.monthly_limit.message}
                        </p>
                    )}
                </div>

                <div>
                    <Label htmlFor="budget-month" className="text-slate-700">
                        Month
                    </Label>
                    <select
                        id="budget-month"
                        {...register("month")}
                        className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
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
                    <Label htmlFor="budget-year" className="text-slate-700">
                        Year
                    </Label>
                    <Input
                        id="budget-year"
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

                <div className="flex items-center gap-2.5 sm:col-span-3">
                    <Button
                        type="submit"
                        className="h-10 bg-slate-900 px-5 text-white hover:bg-slate-800"
                        disabled={loading}
                    >
                        {loading
                            ? "Saving..."
                            : isEditing
                              ? "Save Budget"
                              : "Set Budget"}
                    </Button>

                    {isEditing && (
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10"
                            onClick={onCancelEdit}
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
