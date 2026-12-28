import { useNavigate } from "react-router-dom";
import { ArrowRight, Bot } from "lucide-react";

import { Button } from "@/components/ui/button";

interface AIInsightCardProps {
    message: string;
}

export default function AIInsightCard({ message }: AIInsightCardProps) {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col justify-between gap-5 rounded-xl border border-slate-800 bg-slate-900 p-6 text-white shadow-xs sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-emerald-400">
                    <Bot className="h-5 w-5" />
                </div>

                <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        GradFund AI Summary
                    </p>
                    <p className="text-sm leading-relaxed text-slate-100 sm:text-base">
                        {message}
                    </p>
                </div>
            </div>

            <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/ai")}
                className="shrink-0 gap-2 bg-white text-slate-900 hover:bg-slate-100"
            >
                Ask AI Coach
                <ArrowRight className="h-4 w-4" />
            </Button>
        </div>
    );
}
