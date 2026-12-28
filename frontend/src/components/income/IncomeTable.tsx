import { useMemo, useState } from "react";
import { Pencil, Search, Trash2, Wallet } from "lucide-react";

import DeleteIncomeDialog from "./DeleteIncomeDialog";
import type { Income } from "@/types/income";
import { MONTHS } from "@/constants/categories";
import { formatCurrency } from "@/utils/formatCurrency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface IncomeTableProps {
    income: Income[];
    loading: boolean;
    mutating: boolean;
    onEdit: (income: Income) => void;
    onDelete: (id: number) => Promise<void>;
}

const PAGE_SIZE = 10;

export default function IncomeTable({
    income,
    loading,
    mutating,
    onEdit,
    onDelete,
}: IncomeTableProps) {
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const [monthFilter, setMonthFilter] = useState("ALL");
    const [sortBy, setSortBy] = useState<"newest" | "amount_desc" | "amount_asc">("newest");
    const [page, setPage] = useState(1);

    const filteredIncome = useMemo(() => {
        const query = search.trim().toLowerCase();
        const filtered = income.filter((item) => {
            if (monthFilter !== "ALL" && item.month !== monthFilter) {
                return false;
            }
            if (
                query &&
                !item.source.toLowerCase().includes(query) &&
                !item.month.toLowerCase().includes(query) &&
                !String(item.year).includes(query)
            ) {
                return false;
            }
            return true;
        });

        const sorted = [...filtered];
        if (sortBy === "amount_desc") {
            sorted.sort((a, b) => b.amount - a.amount);
        } else if (sortBy === "amount_asc") {
            sorted.sort((a, b) => a.amount - b.amount);
        }
        return sorted;
    }, [income, search, monthFilter, sortBy]);

    const totalPages = Math.max(1, Math.ceil(filteredIncome.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const paginated = filteredIncome.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE
    );

    if (loading && income.length === 0) {
        return (
            <div className="space-y-3 rounded-xl border border-slate-200/80 bg-white p-6 animate-pulse">
                <div className="h-9 rounded-lg bg-slate-100" />
                <div className="h-12 rounded-lg bg-slate-100" />
                <div className="h-12 rounded-lg bg-slate-100" />
            </div>
        );
    }

    if (income.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Wallet className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900">
                    No income records yet
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                    Add your salary, stipend, or other income sources above to
                    calculate net savings and savings rate.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs">
            {/* Toolbar */}
            <div className="flex flex-col gap-3 border-b border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search income source..."
                        className="h-9 pl-9 text-sm"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        aria-label="Filter by month"
                        value={monthFilter}
                        onChange={(e) => {
                            setMonthFilter(e.target.value);
                            setPage(1);
                        }}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-slate-400"
                    >
                        <option value="ALL">All months</option>
                        {MONTHS.map((m) => (
                            <option key={m} value={m}>
                                {m}
                            </option>
                        ))}
                    </select>

                    <select
                        aria-label="Sort income"
                        value={sortBy}
                        onChange={(e) =>
                            setSortBy(
                                e.target.value as
                                    | "newest"
                                    | "amount_desc"
                                    | "amount_asc"
                            )
                        }
                        className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-slate-400"
                    >
                        <option value="newest">Newest first</option>
                        <option value="amount_desc">Highest amount</option>
                        <option value="amount_asc">Lowest amount</option>
                    </select>
                </div>
            </div>

            {filteredIncome.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                    No income records match your current filter.
                </div>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[540px] text-sm">
                            <thead className="border-b border-slate-200/80 bg-slate-50/70 text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-3 text-left font-medium">
                                        Source
                                    </th>
                                    <th className="px-5 py-3 text-left font-medium">
                                        Period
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
                                {paginated.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition-colors hover:bg-slate-50/70"
                                    >
                                        <td className="px-5 py-3.5 font-medium text-slate-900">
                                            {item.source}
                                        </td>

                                        <td className="px-5 py-3.5 text-slate-600">
                                            {item.month} {item.year}
                                        </td>

                                        <td className="px-5 py-3.5 text-right font-semibold text-emerald-700 tabular-nums">
                                            {formatCurrency(item.amount, {
                                                showDecimals: true,
                                            })}
                                        </td>

                                        <td className="px-5 py-3.5">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    aria-label={`Edit ${item.source}`}
                                                    className="h-8 w-8"
                                                    onClick={() => onEdit(item)}
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Button>

                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    aria-label={`Delete ${item.source}`}
                                                    className="h-8 w-8 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                                    onClick={() =>
                                                        setDeleteId(item.id)
                                                    }
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center justify-between border-t border-slate-200/80 px-5 py-3 text-xs text-slate-500">
                            <span>
                                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                                {Math.min(
                                    safePage * PAGE_SIZE,
                                    filteredIncome.length
                                )}{" "}
                                of {filteredIncome.length}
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

            <DeleteIncomeDialog
                open={deleteId !== null}
                loading={mutating}
                onCancel={() => setDeleteId(null)}
                onConfirm={async () => {
                    if (deleteId === null) return;
                    try {
                        await onDelete(deleteId);
                        setDeleteId(null);
                    } catch {
                        // Error toast handled by hook
                    }
                }}
            />
        </div>
    );
}
