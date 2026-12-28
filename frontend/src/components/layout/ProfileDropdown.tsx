import { useNavigate } from "react-router-dom";
import {
    ChevronDown,
    FileSpreadsheet,
    LogOut,
    PiggyBank,
} from "lucide-react";
import { toast } from "sonner";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

function getInitials(name?: string, email?: string): string {
    if (name && name.trim()) {
        const parts = name.trim().split(/\s+/);
        return parts
            .slice(0, 2)
            .map((p) => p[0]?.toUpperCase() ?? "")
            .join("");
    }
    if (email) {
        return email[0].toUpperCase();
    }
    return "U";
}

export default function ProfileDropdown() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const displayName = user?.full_name || "Account";
    const displayEmail = user?.email || "";
    const initials = getInitials(user?.full_name, user?.email);

    function handleLogout() {
        logout();
        toast.success("Signed out successfully");
        navigate("/login", { replace: true });
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    className="h-9 gap-2 rounded-lg border-slate-200 px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 text-xs font-semibold text-white">
                        {initials}
                    </span>
                    <span className="hidden max-w-[140px] truncate sm:inline">
                        {displayName}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                className="w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
            >
                <DropdownMenuLabel className="px-2.5 py-2">
                    <p className="truncate text-sm font-semibold text-slate-900">
                        {displayName}
                    </p>
                    {displayEmail && (
                        <p className="truncate text-xs font-normal text-slate-500">
                            {displayEmail}
                        </p>
                    )}
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    onClick={() => navigate("/budget")}
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm"
                >
                    <PiggyBank className="mr-2 h-4 w-4 text-slate-500" />
                    Monthly Budget
                </DropdownMenuItem>

                <DropdownMenuItem
                    onClick={() => navigate("/reports")}
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm"
                >
                    <FileSpreadsheet className="mr-2 h-4 w-4 text-slate-500" />
                    Financial Reports
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    onClick={handleLogout}
                    className="cursor-pointer rounded-lg px-2.5 py-2 text-sm text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
