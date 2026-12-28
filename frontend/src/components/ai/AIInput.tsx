import { type FormEvent, useState } from "react";
import { Send } from "lucide-react";

interface AIInputProps {
    onSend: (question: string) => Promise<void>;
    loading: boolean;
}

export default function AIInput({ onSend, loading }: AIInputProps) {
    const [question, setQuestion] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!question.trim() || loading) {
            return;
        }

        const currentQuestion = question;
        setQuestion("");
        await onSend(currentQuestion);
    }

    return (
        <div className="border-t border-slate-200/80 bg-white px-4 py-3.5 sm:px-6">
            <form
                onSubmit={handleSubmit}
                className="mx-auto flex max-w-3xl items-end gap-2.5"
            >
                <textarea
                    value={question}
                    onChange={(event) => setQuestion(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            if (!loading && question.trim()) {
                                event.currentTarget.form?.requestSubmit();
                            }
                        }
                    }}
                    placeholder="Ask about your budget, spending, or savings..."
                    rows={1}
                    disabled={loading}
                    className="max-h-32 min-h-[42px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:ring-2 focus:ring-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                    type="submit"
                    aria-label="Send message"
                    disabled={loading || !question.trim()}
                    className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <Send className="h-4 w-4" />
                </button>
            </form>

            <p className="mx-auto mt-1.5 max-w-3xl text-[11px] text-slate-400">
                Press Enter to send · Shift + Enter for a new line
            </p>
        </div>
    );
}
