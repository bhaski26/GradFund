import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
    getIncome,
    createIncome,
    updateIncome,
    deleteIncome,
} from "@/services/income";
import type {
    Income,
    CreateIncomeRequest,
    UpdateIncomeRequest,
} from "@/types/income";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function useIncome() {
    const [income, setIncome] = useState<Income[]>([]);
    const [loading, setLoading] = useState(true);
    const [mutating, setMutating] = useState(false);
    const [error, setError] = useState("");

    const fetchIncome = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getIncome();
            setIncome(data);
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Failed to load income."));
        } finally {
            setLoading(false);
        }
    }, []);

    async function addIncome(data: CreateIncomeRequest) {
        setMutating(true);
        setError("");

        try {
            await createIncome(data);
            await fetchIncome();
            toast.success("Income record added");
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to create income.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    async function editIncome(id: number, data: UpdateIncomeRequest) {
        setMutating(true);
        setError("");

        try {
            await updateIncome(id, data);
            await fetchIncome();
            toast.success("Income record updated");
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to update income.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    async function removeIncome(id: number) {
        setMutating(true);
        setError("");

        try {
            await deleteIncome(id);
            await fetchIncome();
            toast.success("Income record deleted");
        } catch (err: unknown) {
            const msg = getErrorMessage(err, "Failed to delete income.");
            setError(msg);
            toast.error(msg);
            throw err;
        } finally {
            setMutating(false);
        }
    }

    useEffect(() => {
        void fetchIncome();
    }, [fetchIncome]);

    return {
        income,
        loading,
        mutating,
        error,
        fetchIncome,
        addIncome,
        editIncome,
        removeIncome,
    };
}
