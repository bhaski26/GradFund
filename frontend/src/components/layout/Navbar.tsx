import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import Sidebar from "./Sidebar";
import NotificationBell from "./NotificationBell";
import ProfileDropdown from "./ProfileDropdown";

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
    "/dashboard": {
        title: "Dashboard",
        subtitle: "Your monthly financial snapshot",
    },
    "/income": {
        title: "Income",
        subtitle: "Manage your monthly income sources",
    },
    "/expenses": {
        title: "Expenses",
        subtitle: "Track, filter, and categorize spending",
    },
    "/budget": {
        title: "Budget",
        subtitle: "Configure and monitor monthly limits",
    },
    "/analytics": {
        title: "Analytics",
        subtitle: "Multi-month trends and spending insights",
    },
    "/reports": {
        title: "Reports",
        subtitle: "Monthly financial summaries and CSV exports",
    },
    "/ai": {
        title: "AI Financial Coach",
        subtitle: "Personalized guidance from your real numbers",
    },
};

export default function Navbar() {
    const { pathname } = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const routeMeta = ROUTE_TITLES[pathname] ?? {
        title: "GradFund",
        subtitle: "Personal Finance Platform",
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
                {/* Mobile drawer trigger */}
                <div className="md:hidden">
                    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                aria-label="Open navigation menu"
                                className="h-9 w-9 shrink-0 rounded-lg border-slate-200"
                            >
                                <Menu className="h-4 w-4" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-64 p-0">
                            <Sidebar onNavigate={() => setMobileOpen(false)} />
                        </SheetContent>
                    </Sheet>
                </div>

                <div className="min-w-0">
                    <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
                        {routeMeta.title}
                    </h1>
                    <p className="hidden truncate text-xs text-slate-500 sm:block">
                        {routeMeta.subtitle}
                    </p>
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <NotificationBell />
                <ProfileDropdown />
            </div>
        </header>
    );
}
