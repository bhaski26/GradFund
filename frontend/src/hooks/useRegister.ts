import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import {
    register as registerRequest,
    type RegisterRequest,
} from "@/services/auth";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function useRegister() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function signUp(user: RegisterRequest) {
        try {
            setLoading(true);
            setError("");

            await registerRequest(user);

            toast.success("Account created! Please sign in to continue.");
            navigate("/login", { replace: true });
        } catch (err: unknown) {
            setError(
                getErrorMessage(
                    err,
                    "Unable to create account. Please try again."
                )
            );
        } finally {
            setLoading(false);
        }
    }

    return {
        signUp,
        loading,
        error,
    };
}
