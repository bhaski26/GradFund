import type { ReactNode } from "react";

interface MetricCardProps {
    title: string;
    value: string;
    subtitle?: string;
    icon: ReactNode;
    iconBgClass?: string;
    iconColorClass?: string;
    progressValue?: number;
}

export default function MetricCard({
    title,
    value,
    subtitle,
    icon,
    iconBgClass = "bg-slate-100",
    iconColorClass = "text-slate-700",
    progressValue,
}: MetricCardProps) {
    return (
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition-colors hover:border-slate-300/90">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">{title}</p>
                <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBgClass} ${iconColorClass}`}
                >
                    {icon}
                </div>
            </div>

            <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                {value}
            </p>

            {progressValue !== undefined && (
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-slate-900 transition-all duration-500"
                        style={{
                            width: `${Math.max(0, Math.min(100, progressValue))}%`,
                        }}
                    />
                </div>
            )}

            {subtitle && (
                <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
            )}
        </div>
    );
}
