import axios from "axios";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
            const requestUrl = error.config?.url ?? "";
            const isAuthAttempt =
                requestUrl.includes("/auth/login") ||
                requestUrl.includes("/auth/register");

            if (!isAuthAttempt) {
                localStorage.removeItem("access_token");
                localStorage.removeItem("user_email");
                window.dispatchEvent(new CustomEvent("gradfund:unauthorized"));
            }
        }

        return Promise.reject(error);
    }
);

export default api;
