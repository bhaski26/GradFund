import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { login as loginRequest, type LoginRequest } from "@/services/auth";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function useLogin() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function signIn(credentials: LoginRequest) {
        try {
            setLoading(true);
            setError("");

            const response = await loginRequest(credentials);
            await login(response.access_token);

            toast.success("Welcome back to GradFund");
            navigate("/dashboard", { replace: true });
        } catch (err: unknown) {
            setError(
                getErrorMessage(err, "Invalid email or password.")
            );
        } finally {
            setLoading(false);
        }
    }

    return {
        signIn,
        loading,
        error,
    };
}
