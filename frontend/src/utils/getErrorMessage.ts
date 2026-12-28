import axios from "axios";

export function getErrorMessage(
    err: unknown,
    fallback: string
): string {
    if (axios.isAxiosError(err)) {
        const detail = err.response?.data?.detail;
        if (typeof detail === "string" && detail.trim()) {
            return detail;
        }
        if (Array.isArray(detail) && detail.length > 0) {
            const firstMsg = detail[0]?.msg;
            if (typeof firstMsg === "string") {
                return firstMsg;
            }
        }
    }
    if (err instanceof Error && err.message) {
        return err.message;
    }
    return fallback;
}
