import { useCallback, useState } from "react";

import { askAI, clearAIChat, getAIAdvice } from "@/services/ai";
import { getErrorMessage } from "@/utils/getErrorMessage";

export interface ChatMessage {
    id: string;
    role: "user" | "assistant";
    content: string;
}

export function useAI() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const sendMessage = useCallback(async (question: string) => {
        const trimmedQuestion = question.trim();
        if (!trimmedQuestion) {
            return;
        }

        const userMessage: ChatMessage = {
            id: `user-${Date.now()}`,
            role: "user",
            content: trimmedQuestion,
        };

        setMessages((previous) => [...previous, userMessage]);
        setLoading(true);
        setError("");

        try {
            const response = await askAI(trimmedQuestion);
            const assistantMessage: ChatMessage = {
                id: `assistant-${Date.now()}`,
                role: "assistant",
                content: response.answer,
            };
            setMessages((previous) => [...previous, assistantMessage]);
        } catch (err: unknown) {
            setError(
                getErrorMessage(err, "Unable to reach GradFund AI right now.")
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const loadInitialAdvice = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getAIAdvice();
            setMessages([
                {
                    id: `advice-${Date.now()}`,
                    role: "assistant",
                    content: response.answer,
                },
            ]);
        } catch (err: unknown) {
            setError(
                getErrorMessage(err, "Unable to load your financial insight.")
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const clearChat = useCallback(async () => {
        setMessages([]);
        setError("");
        try {
            await clearAIChat();
        } catch {
            // Non-blocking server memory reset
        }
    }, []);

    return {
        messages,
        loading,
        error,
        sendMessage,
        loadInitialAdvice,
        clearChat,
    };
}
