import { useCallback, useEffect, useState } from "react";

import { getDashboard, type DashboardData } from "@/services/dashboard";
import { getExpenses } from "@/services/expenses";
import {
    getCategoryBreakdown,
    type CategoryBreakdownItem,
} from "@/services/analytics";
import type { Expense } from "@/types/expense";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function useDashboard(month?: number, year?: number) {
    const [data, setData] = useState<DashboardData | null>(null);
    const [categories, setCategories] = useState<CategoryBreakdownItem[]>([]);
    const [recentExpenses, setRecentExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        const today = new Date();
        const targetMonth = month ?? today.getMonth() + 1;
        const targetYear = year ?? today.getFullYear();

        try {
            const [dashboardResp, categoryResp, expenseResp] =
                await Promise.all([
                    getDashboard(targetMonth, targetYear),
                    getCategoryBreakdown(targetMonth, targetYear),
                    getExpenses(targetMonth, targetYear),
                ]);

            setData(dashboardResp);
            setCategories(categoryResp);
            setRecentExpenses(expenseResp.slice(0, 6));
        } catch (err: unknown) {
            setError(getErrorMessage(err, "Failed to load dashboard."));
        } finally {
            setLoading(false);
        }
    }, [month, year]);

    useEffect(() => {
        void loadDashboard();
    }, [loadDashboard]);

    return {
        data,
        categories,
        recentExpenses,
        loading,
        error,
        refresh: loadDashboard,
    };
}
