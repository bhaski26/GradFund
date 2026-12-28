import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DeleteBudgetDialogProps {
    open: boolean;
    label?: string;
    loading?: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}

export default function DeleteBudgetDialog({
    open,
    label,
    loading = false,
    onCancel,
    onConfirm,
}: DeleteBudgetDialogProps) {
    if (!open) {
        return null;
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                    <AlertTriangle className="h-5 w-5" />
                </div>

                <h2 className="mt-4 text-lg font-semibold text-slate-900">
                    Delete monthly budget?
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    Are you sure you want to remove the budget
                    {label ? ` for ${label}` : ""}? Your expense records will not
                    be affected.
                </p>

                <div className="mt-6 flex justify-end gap-2.5">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Deleting..." : "Delete budget"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
