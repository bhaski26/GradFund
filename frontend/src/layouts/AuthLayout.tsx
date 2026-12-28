import type { ReactNode } from "react";
import { BarChart3, Bot, ShieldCheck, TrendingUp } from "lucide-react";

interface AuthLayoutProps {
    children: ReactNode;
}

const highlights = [
    {
        icon: TrendingUp,
        title: "Real-Time Financial Clarity",
        description:
            "Track income, expenses, savings rate, and monthly budgets in one workspace.",
    },
    {
        icon: BarChart3,
        title: "Health Score & Analytics",
        description:
            "Monitor continuous financial health metrics and multi-month spending trends.",
    },
    {
        icon: Bot,
        title: "Transaction-Aware AI Coach",
        description:
            "Get personalized guidance grounded in your actual financial records.",
    },
    {
        icon: ShieldCheck,
        title: "Private & Account-Isolated",
        description:
            "Your financial data stays strictly scoped to your authenticated account.",
    },
];

export default function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
            {/* Brand Panel */}
            <div className="hidden flex-col justify-between bg-slate-950 p-12 text-white lg:flex xl:p-16">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-950">
                        <TrendingUp className="h-5 w-5" />
                    </div>
                    <span className="text-xl font-semibold tracking-tight">
                        GradFund
                    </span>
                </div>

                <div className="max-w-lg space-y-8">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                            Personal Finance Management
                        </p>
                        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-white">
                            Take control of every rupee with clarity.
                        </h1>
                        <p className="mt-4 text-base leading-relaxed text-slate-400">
                            Organize income, track expenses, set monthly limits,
                            and improve your financial health with data-backed
                            guidance.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {highlights.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.title}
                                    className="rounded-xl border border-slate-800 bg-slate-900/60 p-4"
                                >
                                    <Icon className="h-4 w-4 text-emerald-400" />
                                    <h2 className="mt-2.5 text-sm font-medium text-white">
                                        {item.title}
                                    </h2>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <p className="text-xs text-slate-500">
                    © {new Date().getFullYear()} GradFund. All rights reserved.
                </p>
            </div>

            {/* Form Panel */}
            <div className="flex items-center justify-center p-6 sm:p-10">
                {children}
            </div>
        </div>
    );
}
