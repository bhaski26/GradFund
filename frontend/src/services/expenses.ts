import type {
    Expense,
    CreateExpenseRequest,
    UpdateExpenseRequest,
} from "@/types/expense";
import api from "./api";

export interface ExpenseSummary {
    total_expenses: number;
    expense_count: number;
}

export interface CategorySummaryItem {
    category: string;
    total: number;
}

export async function getExpenses(
    month?: number,
    year?: number
): Promise<Expense[]> {
    const response = await api.get<Expense[]>("/expenses/", {
        params:
            month !== undefined && year !== undefined
                ? { month, year }
                : undefined,
    });

    return response.data;
}

export async function getExpenseSummary(
    month?: number,
    year?: number
): Promise<ExpenseSummary> {
    const response = await api.get<ExpenseSummary>("/expenses/summary", {
        params:
            month !== undefined && year !== undefined
                ? { month, year }
                : undefined,
    });
    return response.data;
}

export async function getCategorySummary(
    month?: number,
    year?: number
): Promise<CategorySummaryItem[]> {
    const response = await api.get<CategorySummaryItem[]>(
        "/expenses/category-summary",
        {
            params:
                month !== undefined && year !== undefined
                    ? { month, year }
                    : undefined,
        }
    );
    return response.data;
}

export async function createExpense(
    data: CreateExpenseRequest
): Promise<Expense> {
    const response = await api.post<Expense>("/expenses/", data);
    return response.data;
}

export async function updateExpense(
    id: number,
    data: UpdateExpenseRequest
): Promise<Expense> {
    const response = await api.put<Expense>(`/expenses/${id}`, data);
    return response.data;
}

export async function deleteExpense(id: number): Promise<void> {
    await api.delete(`/expenses/${id}`);
}
