import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { getCurrentUser, type AuthUser } from "@/services/auth";
import { AuthContext } from "./authContextValue";

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [token, setToken] = useState<string | null>(() =>
        localStorage.getItem("access_token")
    );
    const [user, setUser] = useState<AuthUser | null>(null);
    const [authLoading, setAuthLoading] = useState<boolean>(() =>
        Boolean(localStorage.getItem("access_token"))
    );

    const logout = useCallback(() => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user_email");
        setToken(null);
        setUser(null);
        setAuthLoading(false);
    }, []);

    const refreshUser = useCallback(async () => {
        const storedToken = localStorage.getItem("access_token");
        if (!storedToken) {
            setUser(null);
            setAuthLoading(false);
            return;
        }

        try {
            const profile = await getCurrentUser();
            setUser(profile);
        } catch {
            logout();
        } finally {
            setAuthLoading(false);
        }
    }, [logout]);

    useEffect(() => {
        if (token) {
            setAuthLoading(true);
            void refreshUser();
        } else {
            setUser(null);
            setAuthLoading(false);
        }
    }, [token, refreshUser]);

    useEffect(() => {
        function handleUnauthorized() {
            logout();
        }

        window.addEventListener("gradfund:unauthorized", handleUnauthorized);
        return () => {
            window.removeEventListener(
                "gradfund:unauthorized",
                handleUnauthorized
            );
        };
    }, [logout]);

    const login = useCallback(async (newToken: string) => {
        localStorage.setItem("access_token", newToken);
        setToken(newToken);
        setAuthLoading(true);
        try {
            const profile = await getCurrentUser();
            setUser(profile);
        } catch {
            // Token stored; refreshUser handles invalid token
        } finally {
            setAuthLoading(false);
        }
    }, []);

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                authLoading,
                isAuthenticated: Boolean(token),
                login,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
