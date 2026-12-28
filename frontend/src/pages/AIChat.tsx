import { useEffect } from "react";

import DashboardLayout from "@/components/layout/DashboardLayout";
import AIHeader from "@/components/ai/AIHeader";
import AIChat from "@/components/ai/AIChat";
import AIInput from "@/components/ai/AIInput";
import { useAI } from "@/hooks/useAI";

export default function AI() {
    const {
        messages,
        loading,
        error,
        sendMessage,
        loadInitialAdvice,
        clearChat,
    } = useAI();

    useEffect(() => {
        void loadInitialAdvice();
    }, [loadInitialAdvice]);

    return (
        <DashboardLayout fullHeight>
            <div className="flex h-[calc(100vh-8.5rem)] min-h-[500px] flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs">
                <AIHeader onClear={clearChat} disabled={loading} />

                <AIChat
                    messages={messages}
                    loading={loading}
                    onSendMessage={sendMessage}
                />

                {error && (
                    <div
                        role="alert"
                        className="border-t border-rose-200 bg-rose-50 px-5 py-2.5 text-center text-xs font-medium text-rose-700"
                    >
                        {error}
                    </div>
                )}

                <AIInput onSend={sendMessage} loading={loading} />
            </div>
        </DashboardLayout>
    );
}
