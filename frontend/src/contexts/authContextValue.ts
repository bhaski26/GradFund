import { createContext } from "react";
import type { AuthUser } from "@/services/auth";

export interface AuthContextType {
    token: string | null;
    user: AuthUser | null;
    authLoading: boolean;
    isAuthenticated: boolean;
    login: (token: string) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);
