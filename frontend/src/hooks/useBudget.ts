import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
    getBudgets,
    createBudget,
    updateBudget,
    deleteBudget,
} from "@/services/budget";
import {
    getBudgetPerformance,
    type BudgetPerformanceItem,
} from "@/services/analytics";
import type {
    Budget,
    CreateBudgetRequest,
    UpdateBudgetRequest,
} from "@/types/budget";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function useBudget() {
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [performance, setPerformance] = useState<BudgetPerformanceItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [mutating, setMutating] = useState(false);
    const [error, setError] = useState("");

    const fetchBudgets = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [budgetData, perfData] = await Promise.all([
                getBudgets(),
                getBudgetPerformance(),
            ]);
            setBudgets(budgetData);
            setPerformance(perfData);
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Failed to load budgets."));
        } finally {
            setLoading(false);
        }
    }, []);

    async function addBudget(data: CreateBudgetRequest) {
        setMutating(true);
        setError("");

        try {
            await createBudget(data);
            await fetchBudgets();
            toast.success(`Budget set for ${data.month} ${data.year}`);
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to create budget.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    async function editBudget(id: number, data: UpdateBudgetRequest) {
        setMutating(true);
        setError("");

        try {
            await updateBudget(id, data);
            await fetchBudgets();
            toast.success(`Budget updated for ${data.month} ${data.year}`);
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to update budget.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    async function removeBudget(id: number) {
        setMutating(true);
        setError("");

        try {
            await deleteBudget(id);
            await fetchBudgets();
            toast.success("Budget deleted");
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to delete budget.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    useEffect(() => {
        void fetchBudgets();
    }, [fetchBudgets]);

    return {
        budgets,
        performance,
        loading,
        mutating,
        error,
        fetchBudgets,
        addBudget,
        editBudget,
        removeBudget,
    };
}
