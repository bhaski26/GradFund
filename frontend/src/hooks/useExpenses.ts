import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
    getExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
} from "@/services/expenses";
import type {
    Expense,
    CreateExpenseRequest,
    UpdateExpenseRequest,
} from "@/types/expense";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function useExpenses(month?: number, year?: number) {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [mutating, setMutating] = useState(false);
    const [error, setError] = useState("");

    const fetchExpenses = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getExpenses(month, year);
            setExpenses(data);
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Failed to load expenses."));
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    async function addExpense(data: CreateExpenseRequest) {
        setMutating(true);
        setError("");

        try {
            await createExpense(data);
            await fetchExpenses();
            toast.success("Expense recorded");
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to create expense.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    async function editExpense(id: number, data: UpdateExpenseRequest) {
        setMutating(true);
        setError("");

        try {
            await updateExpense(id, data);
            await fetchExpenses();
            toast.success("Expense updated");
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to update expense.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    async function removeExpense(id: number) {
        setMutating(true);
        setError("");

        try {
            await deleteExpense(id);
            await fetchExpenses();
            toast.success("Expense deleted");
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to delete expense.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    useEffect(() => {
        void fetchExpenses();
    }, [fetchExpenses]);

    return {
        expenses,
        loading,
        mutating,
        error,
        fetchExpenses,
        addExpense,
        editExpense,
        removeExpense,
    };
}
