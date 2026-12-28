import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { EXPENSE_CATEGORIES } from "@/constants/categories";
import { expenseSchema, type ExpenseFormData } from "@/schemas/expenseSchema";
import type {
    Expense,
    CreateExpenseRequest,
    UpdateExpenseRequest,
} from "@/types/expense";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ExpenseFormProps {
    editingExpense?: Expense | null;
    onCancelEdit?: () => void;
    onAdd: (data: CreateExpenseRequest) => Promise<void>;
    onEdit: (id: number, data: UpdateExpenseRequest) => Promise<void>;
    loading: boolean;
    error: string;
}

type ExpenseFormInput = z.input<typeof expenseSchema>;

function getDefaultValues(): ExpenseFormInput {
    const today = new Date();
    const localIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    return {
        title: "",
        amount: "",
        category: "FOOD",
        expense_date: localIso,
    };
}

export default function ExpenseForm({
    editingExpense = null,
    onCancelEdit,
    onAdd,
    onEdit,
    loading,
    error,
}: ExpenseFormProps) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ExpenseFormInput, unknown, ExpenseFormData>({
        resolver: zodResolver(expenseSchema),
        defaultValues: getDefaultValues(),
    });

    useEffect(() => {
        if (editingExpense) {
            reset({
                title: editingExpense.title,
                amount: editingExpense.amount,
                category: editingExpense.category,
                expense_date: editingExpense.expense_date,
            });
        } else {
            reset(getDefaultValues());
        }
    }, [editingExpense, reset]);

    async function onSubmit(data: ExpenseFormData) {
        try {
            if (editingExpense) {
                await onEdit(editingExpense.id, data);
                onCancelEdit?.();
                return;
            }

            await onAdd(data);
            reset(getDefaultValues());
        } catch {
            // Keep form fields intact when server rejects request
        }
    }

    const isEditing = editingExpense !== null;

    return (
        <div className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-900">
                    {isEditing ? "Edit Expense" : "Record Expense"}
                </h2>
                <p className="mt-0.5 text-sm text-slate-500">
                    {isEditing
                        ? "Update the selected transaction details."
                        : "Add an expense to keep your monthly budget and analytics up to date."}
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
                    <Label htmlFor="expense-title" className="text-slate-700">
                        Description
                    </Label>
                    <Input
                        id="expense-title"
                        placeholder="e.g. Groceries, Metro Card"
                        className="mt-1.5 h-10"
                        {...register("title")}
                    />
                    {errors.title && (
                        <p className="mt-1 text-xs text-rose-600">
                            {errors.title.message}
                        </p>
                    )}
                </div>

                <div>
                    <Label htmlFor="expense-amount" className="text-slate-700">
                        Amount (₹)
                    </Label>
                    <Input
                        id="expense-amount"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g. 450"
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
                    <Label htmlFor="expense-category" className="text-slate-700">
                        Category
                    </Label>
                    <select
                        id="expense-category"
                        {...register("category")}
                        className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                    >
                        <option value="">Select category</option>
                        {EXPENSE_CATEGORIES.map((cat) => (
                            <option key={cat.value} value={cat.value}>
                                {cat.label}
                            </option>
                        ))}
                    </select>
                    {errors.category && (
                        <p className="mt-1 text-xs text-rose-600">
                            {errors.category.message}
                        </p>
                    )}
                </div>

                <div>
                    <Label htmlFor="expense-date" className="text-slate-700">
                        Date
                    </Label>
                    <Input
                        id="expense-date"
                        type="date"
                        className="mt-1.5 h-10"
                        {...register("expense_date")}
                    />
                    {errors.expense_date && (
                        <p className="mt-1 text-xs text-rose-600">
                            {errors.expense_date.message}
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
                              ? "Update Expense"
                              : "Add Expense"}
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
