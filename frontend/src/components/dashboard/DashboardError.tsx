import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardErrorProps {
    message?: string;
    onRetry: () => void;
}

export default function DashboardError({
    message,
    onRetry,
}: DashboardErrorProps) {
    return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <AlertTriangle className="h-6 w-6" />
            </div>

            <h2 className="text-lg font-semibold text-slate-900">
                Unable to load dashboard
            </h2>

            <p className="max-w-sm text-sm text-slate-500">
                {message || "We could not retrieve your financial overview right now."}
            </p>

            <Button onClick={onRetry} className="mt-2">
                Try again
            </Button>
        </div>
    );
}
