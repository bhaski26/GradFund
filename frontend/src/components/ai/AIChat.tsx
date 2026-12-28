import { useEffect, useRef } from "react";
import {
    ArrowRight,
    BarChart3,
    CalendarCheck,
    PiggyBank,
    Receipt,
    Sparkles,
} from "lucide-react";

import type { ChatMessage } from "@/hooks/useAI";
import AIMessage from "./AIMessage";
import AILoading from "./AILoading";

interface AIChatProps {
    messages: ChatMessage[];
    loading: boolean;
    onSendMessage: (question: string) => void;
}

const suggestedQuestions = [
    {
        icon: BarChart3,
        question: "How am I doing financially this month?",
    },
    {
        icon: Receipt,
        question: "Where am I spending the most?",
    },
    {
        icon: PiggyBank,
        question: "How can I improve my savings?",
    },
    {
        icon: CalendarCheck,
        question: "Am I staying within my budget?",
    },
];

export default function AIChat({
    messages,
    loading,
    onSendMessage,
}: AIChatProps) {
    const bottomRef = useRef<HTMLDivElement>(null);

    const hasUserMessages = messages.some((m) => m.role === "user");

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    return (
        <div className="flex-1 overflow-y-auto bg-slate-50/40 px-4 py-5 sm:px-6">
            <div className="mx-auto flex max-w-3xl flex-col gap-4">
                {messages.length === 0 && !loading && (
                    <div className="flex min-h-[260px] flex-col items-center justify-center pt-6 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <h3 className="mt-4 text-lg font-semibold text-slate-900">
                            Ask GradFund AI
                        </h3>
                        <p className="mt-1.5 max-w-md text-sm text-slate-500">
                            Ask anything about your monthly budget, spending
                            categories, savings rate, or financial health score.
                        </p>
                    </div>
                )}

                {messages.map((message) => (
                    <AIMessage key={message.id} message={message} />
                ))}

                {loading && <AILoading />}

                {/* Show suggested questions until the user asks their first question */}
                {!hasUserMessages && !loading && (
                    <div className="mt-2">
                        <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                            Suggested questions
                        </p>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {suggestedQuestions.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.question}
                                        type="button"
                                        disabled={loading}
                                        onClick={() =>
                                            onSendMessage(item.question)
                                        }
                                        className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white">
                                            <Icon className="h-4 w-4" />
                                        </div>
                                        <span className="flex-1 text-sm font-medium text-slate-700">
                                            {item.question}
                                        </span>
                                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-slate-700" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div ref={bottomRef} />
            </div>
        </div>
    );
}
