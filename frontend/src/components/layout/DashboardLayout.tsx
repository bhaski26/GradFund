import type { ReactNode } from "react";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

interface DashboardLayoutProps {
    children: ReactNode;
    fullHeight?: boolean;
}

export default function DashboardLayout({
    children,
    fullHeight = false,
}: DashboardLayoutProps) {
    return (
        <div className="flex min-h-screen bg-slate-50 text-slate-900">
            {/* Desktop Sidebar */}
            <div className="hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:block md:w-64">
                <Sidebar />
            </div>

            {/* Main Content Shell */}
            <div className="flex min-w-0 flex-1 flex-col md:pl-64">
                <Navbar />

                <main
                    className={
                        fullHeight
                            ? "mx-auto flex w-full max-w-7xl flex-1 flex-col p-4 sm:p-6 lg:p-8"
                            : "mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8"
                    }
                >
                    {children}
                </main>
            </div>
        </div>
    );
}
