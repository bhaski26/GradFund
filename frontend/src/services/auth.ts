import api from "./api";

export interface AuthUser {
    id: number;
    full_name: string;
    email: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    access_token: string;
    token_type: string;
}

export interface RegisterRequest {
    full_name: string;
    email: string;
    password: string;
}

export async function login(
    credentials: LoginRequest
): Promise<LoginResponse> {
    const formData = new URLSearchParams();
    formData.append("username", credentials.email.trim());
    formData.append("password", credentials.password);

    const response = await api.post<LoginResponse>("/auth/login", formData, {
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
    });

    return response.data;
}

export async function register(user: RegisterRequest): Promise<void> {
    await api.post("/auth/register", {
        ...user,
        full_name: user.full_name.trim(),
        email: user.email.trim(),
    });
}

export async function getCurrentUser(): Promise<AuthUser> {
    const response = await api.get<AuthUser>("/auth/me");
    return response.data;
}
