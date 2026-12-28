import { Bot, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AIHeaderProps {
    onClear: () => void;
    disabled?: boolean;
}

export default function AIHeader({ onClear, disabled }: AIHeaderProps) {
    return (
        <div className="flex items-center justify-between border-b border-slate-200/80 bg-white px-5 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                    <Bot className="h-4 w-4" />
                </div>

                <div>
                    <div className="flex items-center gap-1.5">
                        <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
                            GradFund AI Coach
                        </h2>
                        <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                    </div>
                    <p className="text-xs text-slate-500">
                        Powered by your live income, expenses, and monthly budget
                    </p>
                </div>
            </div>

            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClear}
                disabled={disabled}
                className="h-8 gap-1.5 text-xs text-slate-600"
            >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear chat
            </Button>
        </div>
    );
}
