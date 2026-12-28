import { useMemo, useState } from "react";
import { Pencil, Receipt, Search, Trash2, X } from "lucide-react";

import type { Expense } from "@/types/expense";
import { EXPENSE_CATEGORIES, getCategoryMeta } from "@/constants/categories";
import { formatCurrency, formatDate } from "@/utils/formatCurrency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DeleteExpenseDialog from "./DeleteExpenseDialog";

interface ExpenseTableProps {
    expenses: Expense[];
    loading: boolean;
    mutating: boolean;
    onEdit: (expense: Expense) => void;
    onDelete: (id: number) => Promise<void>;
}

const PAGE_SIZE = 10;

export default function ExpenseTable({
    expenses,
    loading,
    mutating,
    onEdit,
    onDelete,
}: ExpenseTableProps) {
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [sortBy, setSortBy] = useState<
        "date_desc" | "date_asc" | "amount_desc" | "amount_asc"
    >("date_desc");
    const [page, setPage] = useState(1);

    const hasActiveFilters =
        Boolean(search.trim()) ||
        categoryFilter !== "ALL" ||
        Boolean(dateFrom) ||
        Boolean(dateTo);

    const filteredExpenses = useMemo(() => {
        const q = search.trim().toLowerCase();

        const filtered = expenses.filter((exp) => {
            if (categoryFilter !== "ALL" && exp.category !== categoryFilter) {
                return false;
            }
            if (q && !exp.title.toLowerCase().includes(q)) {
                return false;
            }
            if (dateFrom && exp.expense_date < dateFrom) {
                return false;
            }
            if (dateTo && exp.expense_date > dateTo) {
                return false;
            }
            return true;
        });

        const sorted = [...filtered];
        switch (sortBy) {
            case "date_asc":
                sorted.sort((a, b) =>
                    a.expense_date.localeCompare(b.expense_date)
                );
                break;
            case "amount_desc":
                sorted.sort((a, b) => b.amount - a.amount);
                break;
            case "amount_asc":
                sorted.sort((a, b) => a.amount - b.amount);
                break;
            case "date_desc":
            default:
                sorted.sort((a, b) =>
                    b.expense_date.localeCompare(a.expense_date)
                );
                break;
        }
        return sorted;
    }, [expenses, search, categoryFilter, dateFrom, dateTo, sortBy]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredExpenses.length / PAGE_SIZE)
    );
    const safePage = Math.min(page, totalPages);
    const paginated = filteredExpenses.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE
    );

    async function handleConfirmDelete() {
        if (deleteId === null) return;
        try {
            await onDelete(deleteId);
            setDeleteId(null);
        } catch {
            // Error toast handled by hook
        }
    }

    function clearFilters() {
        setSearch("");
        setCategoryFilter("ALL");
        setDateFrom("");
        setDateTo("");
        setPage(1);
    }

    if (loading && expenses.length === 0) {
        return (
            <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-6 animate-pulse">
                <div className="h-9 rounded-lg bg-slate-100" />
                <div className="h-12 rounded-lg bg-slate-100" />
                <div className="h-12 rounded-lg bg-slate-100" />
            </div>
        );
    }

    if (!loading && expenses.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <Receipt className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900">
                    No expenses recorded for this period
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                    Add an expense above or switch the period selector to view
                    historical spending.
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs">
                {/* Filter & Search Toolbar */}
                <div className="flex flex-col gap-3 border-b border-slate-200/80 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative flex-1 lg:max-w-xs">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <Input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search transactions..."
                            className="h-9 pl-9 text-sm"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            aria-label="Filter by category"
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                setPage(1);
                            }}
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-slate-400"
                        >
                            <option value="ALL">All categories</option>
                            {EXPENSE_CATEGORIES.map((cat) => (
                                <option key={cat.value} value={cat.value}>
                                    {cat.label}
                                </option>
                            ))}
                        </select>

                        <input
                            type="date"
                            aria-label="From date"
                            value={dateFrom}
                            onChange={(e) => {
                                setDateFrom(e.target.value);
                                setPage(1);
                            }}
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-slate-400"
                        />

                        <input
                            type="date"
                            aria-label="To date"
                            value={dateTo}
                            onChange={(e) => {
                                setDateTo(e.target.value);
                                setPage(1);
                            }}
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 outline-none focus:border-slate-400"
                        />

                        <select
                            aria-label="Sort expenses"
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(
                                    e.target.value as
                                        | "date_desc"
                                        | "date_asc"
                                        | "amount_desc"
                                        | "amount_asc"
                                )
                            }
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-slate-400"
                        >
                            <option value="date_desc">Newest first</option>
                            <option value="date_asc">Oldest first</option>
                            <option value="amount_desc">Highest amount</option>
                            <option value="amount_asc">Lowest amount</option>
                        </select>

                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={clearFilters}
                                className="h-9 gap-1 px-2.5 text-xs text-slate-600"
                            >
                                <X className="h-3.5 w-3.5" />
                                Clear
                            </Button>
                        )}
                    </div>
                </div>

                {filteredExpenses.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                        No transactions match your search or filters.
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px] text-sm">
                                <thead className="border-b border-slate-200/80 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 text-left font-medium">
                                            Description
                                        </th>
                                        <th className="px-5 py-3 text-left font-medium">
                                            Category
                                        </th>
                                        <th className="px-5 py-3 text-left font-medium">
                                            Date
                                        </th>
                                        <th className="px-5 py-3 text-right font-medium">
                                            Amount
                                        </th>
                                        <th className="px-5 py-3 text-right font-medium">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {paginated.map((expense) => {
                                        const meta = getCategoryMeta(
                                            expense.category
                                        );
                                        return (
                                            <tr
                                                key={expense.id}
                                                className="transition-colors hover:bg-slate-50/70"
                                            >
                                                <td className="px-5 py-3.5 font-medium text-slate-900">
                                                    {expense.title}
                                                </td>

                                                <td className="px-5 py-3.5">
                                                    <span
                                                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                                                    >
                                                        {meta.label}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-3.5 text-slate-600">
                                                    {formatDate(
                                                        expense.expense_date
                                                    )}
                                                </td>

                                                <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                                                    {formatCurrency(
                                                        expense.amount,
                                                        { showDecimals: true }
                                                    )}
                                                </td>

                                                <td className="px-5 py-3.5">
                                                    <div className="flex justify-end gap-1.5">
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            aria-label={`Edit ${expense.title}`}
                                                            className="h-8 w-8"
                                                            onClick={() =>
                                                                onEdit(expense)
                                                            }
                                                        >
                                                            <Pencil className="h-3.5 w-3.5" />
                                                        </Button>

                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            aria-label={`Delete ${expense.title}`}
                                                            className="h-8 w-8 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                                            onClick={() =>
                                                                setDeleteId(
                                                                    expense.id
                                                                )
                                                            }
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center justify-between border-t border-slate-200/80 px-5 py-3 text-xs text-slate-500">
                                <span>
                                    Showing {(safePage - 1) * PAGE_SIZE + 1}–
                                    {Math.min(
                                        safePage * PAGE_SIZE,
                                        filteredExpenses.length
                                    )}{" "}
                                    of {filteredExpenses.length}
                                </span>

                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={safePage <= 1}
                                        onClick={() =>
                                            setPage((p) => Math.max(1, p - 1))
                                        }
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={safePage >= totalPages}
                                        onClick={() =>
                                            setPage((p) =>
                                                Math.min(totalPages, p + 1)
                                            )
                                        }
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            <DeleteExpenseDialog
                open={deleteId !== null}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteId(null)}
                loading={mutating}
            />
        </>
    );
}
