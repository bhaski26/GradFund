import { useEffect, useRef } from "react";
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
icon: "📊",
question: "How am I doing financially this month?",
},
{
icon: "💸",
question: "Where am I spending the most?",
},
{
icon: "🎯",
question: "How can I improve my savings?",
},
{
icon: "📅",
question: "Am I staying within my budget?",
},
];

export default function AIChat({
messages,
loading,
onSendMessage,
}: AIChatProps) {
const bottomRef = useRef<HTMLDivElement>(null);

useEffect(() => {
    bottomRef.current?.scrollIntoView({
        behavior: "smooth",
    });
}, [messages, loading]);

return (
    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-4xl flex-col gap-5">
            {messages.length === 0 && !loading && (
                <div className="flex min-h-[400px] items-center justify-center">
                    <div className="w-full max-w-lg text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white">
                            <span className="text-xl">✦</span>
                        </div>

                        <h2 className="text-xl font-semibold text-slate-900">
                            Ask GradFund AI
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Your personal financial coach. Understand your
                            money and make better financial decisions.
                        </p>

                        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {suggestedQuestions.map((item) => (
                                <button
                                    key={item.question}
                                    type="button"
                                    disabled={loading}
                                    onClick={() =>
                                        onSendMessage(item.question)
                                    }
                                    className="group flex min-h-20 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <span className="text-xl">
                                        {item.icon}
                                    </span>

                                    <span className="flex-1 text-sm font-medium text-slate-700">
                                        {item.question}
                                    </span>

                                    <span className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-slate-900">
                                        →
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {messages.map((message, index) => (
                <AIMessage
                    key={`${message.role}-${index}`}
                    message={message}
                />
            ))}

            {loading && <AILoading />}

            <div ref={bottomRef} />
        </div>
    </div>
);

}
