import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, TrendingUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginFormData } from "@/schemas/loginSchema";
import { useLogin } from "@/hooks/useLogin";

export default function LoginForm() {
    const [showPassword, setShowPassword] = useState(false);
    const { signIn, loading, error } = useLogin();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    async function onSubmit(data: LoginFormData) {
        await signIn(data);
    }

    return (
        <div className="w-full max-w-md">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-7 shadow-sm sm:p-8">
                <div className="mb-7">
                    <div className="mb-4 flex items-center gap-2.5 lg:hidden">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                            <TrendingUp className="h-4 w-4" />
                        </div>
                        <span className="text-lg font-semibold text-slate-900">
                            GradFund
                        </span>
                    </div>

                    <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                        Sign in to your account
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        Enter your credentials to access your financial workspace.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div>
                        <Label htmlFor="email" className="text-slate-700">
                            Email address
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            className="mt-1.5 h-10"
                            {...register("email")}
                        />
                        {errors.email && (
                            <p className="mt-1.5 text-xs text-rose-600">
                                {errors.email.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <Label htmlFor="password" className="text-slate-700">
                            Password
                        </Label>
                        <div className="relative mt-1.5">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                autoComplete="current-password"
                                placeholder="Enter your password"
                                className="h-10 pr-10"
                                {...register("password")}
                            />
                            <button
                                type="button"
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="mt-1.5 text-xs text-rose-600">
                                {errors.password.message}
                            </p>
                        )}
                    </div>

                    <Button
                        type="submit"
                        className="mt-2 h-10 w-full bg-slate-900 text-white hover:bg-slate-800"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign in"}
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm text-slate-500">
                    New to GradFund?{" "}
                    <Link
                        to="/register"
                        className="font-medium text-slate-900 underline-offset-4 hover:underline"
                    >
                        Create an account
                    </Link>
                </div>
            </div>
        </div>
    );
}
