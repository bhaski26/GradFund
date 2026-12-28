import { NavLink } from "react-router-dom";
import {
    BarChart3,
    Bot,
    FileSpreadsheet,
    LayoutDashboard,
    PiggyBank,
    Receipt,
    TrendingUp,
    Wallet,
} from "lucide-react";

const primaryLinks = [
    { title: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
    { title: "Income", icon: Wallet, href: "/income" },
    { title: "Expenses", icon: Receipt, href: "/expenses" },
    { title: "Budget", icon: PiggyBank, href: "/budget" },
];

const insightsLinks = [
    { title: "Analytics", icon: BarChart3, href: "/analytics" },
    { title: "Reports", icon: FileSpreadsheet, href: "/reports" },
    { title: "AI Coach", icon: Bot, href: "/ai" },
];

interface SidebarProps {
    onNavigate?: () => void;
}

export default function Sidebar({ onNavigate }: SidebarProps) {
    return (
        <aside className="flex h-full w-64 flex-col border-r border-slate-200/80 bg-white">
            {/* Brand */}
            <div className="flex h-16 items-center gap-3 border-b border-slate-200/80 px-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
                    <TrendingUp className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                    <p className="text-base font-semibold tracking-tight text-slate-900">
                        GradFund
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">
                        Personal Finance
                    </p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
                <div>
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Overview
                    </p>
                    <div className="space-y-1">
                        {primaryLinks.map((link) => {
                            const Icon = link.icon;
                            return (
                                <NavLink
                                    key={link.href}
                                    to={link.href}
                                    onClick={onNavigate}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                            isActive
                                                ? "bg-slate-900 text-white shadow-xs"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                        }`
                                    }
                                >
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span>{link.title}</span>
                                </NavLink>
                            );
                        })}
                    </div>
                </div>

                <div>
                    <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Intelligence
                    </p>
                    <div className="space-y-1">
                        {insightsLinks.map((link) => {
                            const Icon = link.icon;
                            return (
                                <NavLink
                                    key={link.href}
                                    to={link.href}
                                    onClick={onNavigate}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                            isActive
                                                ? "bg-slate-900 text-white shadow-xs"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                        }`
                                    }
                                >
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span>{link.title}</span>
                                </NavLink>
                            );
                        })}
                    </div>
                </div>
            </nav>

            {/* Footer hint */}
            <div className="border-t border-slate-200/80 p-4">
                <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                    <p className="text-xs font-medium text-slate-700">
                        Currency: INR (₹)
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                        Data synced in real time
                    </p>
                </div>
            </div>
        </aside>
    );
}
