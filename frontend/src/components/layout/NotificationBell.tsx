import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, AlertTriangle, Bell, CheckCircle2, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getDashboard } from "@/services/dashboard";
import { formatCurrency } from "@/utils/formatCurrency";

interface AlertNotification {
    id: string;
    severity: "warning" | "danger" | "info";
    title: string;
    description: string;
    href: string;
}

export default function NotificationBell() {
    const navigate = useNavigate();
    const [alerts, setAlerts] = useState<AlertNotification[]>([]);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadAlerts() {
            try {
                const dash = await getDashboard();
                if (!active) return;

                const nextAlerts: AlertNotification[] = [];

                if (dash.monthly_limit <= 0) {
                    nextAlerts.push({
                        id: "missing-budget",
                        severity: "info",
                        title: "Monthly budget not configured",
                        description:
                            "Set your monthly spending limit to track utilization.",
                        href: "/budget",
                    });
                } else if (dash.usage_percentage > 100) {
                    nextAlerts.push({
                        id: "over-budget",
                        severity: "danger",
                        title: "Monthly budget exceeded",
                        description: `You are over budget by ${formatCurrency(Math.abs(dash.remaining_budget))}.`,
                        href: "/expenses",
                    });
                } else if (dash.usage_percentage >= 80) {
                    nextAlerts.push({
                        id: "near-budget",
                        severity: "warning",
                        title: "Approaching budget limit",
                        description: `${dash.usage_percentage.toFixed(1)}% used (${formatCurrency(dash.remaining_budget)} left).`,
                        href: "/budget",
                    });
                }

                if (dash.total_income === 0 && dash.total_expenses === 0) {
                    nextAlerts.push({
                        id: "get-started",
                        severity: "info",
                        title: "Add your first transaction",
                        description:
                            "Record income or expenses to generate analytics and insights.",
                        href: "/income",
                    });
                }

                setAlerts(nextAlerts);
            } catch {
                // Fail quietly for ambient notifications
            } finally {
                if (active) setLoaded(true);
            }
        }

        void loadAlerts();
        return () => {
            active = false;
        };
    }, []);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    aria-label="Financial notifications"
                    className="relative h-9 w-9 rounded-lg border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                    <Bell className="h-4 w-4" />
                    {alerts.length > 0 && (
                        <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                    )}
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                className="w-80 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
            >
                <DropdownMenuLabel className="flex items-center justify-between px-2.5 py-2">
                    <span className="text-sm font-semibold text-slate-900">
                        Alerts
                    </span>
                    {alerts.length > 0 && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                            {alerts.length}
                        </span>
                    )}
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                {!loaded ? (
                    <div className="px-3 py-4 text-center text-xs text-slate-500">
                        Checking alerts...
                    </div>
                ) : alerts.length === 0 ? (
                    <div className="flex flex-col items-center gap-1.5 px-3 py-5 text-center">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        <p className="text-sm font-medium text-slate-800">
                            All caught up
                        </p>
                        <p className="text-xs text-slate-500">
                            Your budget and spending are on track this month.
                        </p>
                    </div>
                ) : (
                    alerts.map((alert) => (
                        <DropdownMenuItem
                            key={alert.id}
                            onClick={() => navigate(alert.href)}
                            className="cursor-pointer items-start gap-2.5 rounded-lg px-2.5 py-2.5"
                        >
                            {alert.severity === "danger" ? (
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                            ) : alert.severity === "warning" ? (
                                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            ) : (
                                <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                            )}
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-900">
                                    {alert.title}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    {alert.description}
                                </p>
                            </div>
                        </DropdownMenuItem>
                    ))
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
