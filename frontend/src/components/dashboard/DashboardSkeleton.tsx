export default function DashboardSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="h-24 rounded-xl bg-slate-200/70" />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[1, 2, 3, 4].map((card) => (
                    <div
                        key={card}
                        className="h-32 rounded-xl bg-slate-200/70"
                    />
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="h-56 rounded-xl bg-slate-200/70" />
                <div className="h-56 rounded-xl bg-slate-200/70" />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="h-64 rounded-xl bg-slate-200/70" />
                <div className="h-64 rounded-xl bg-slate-200/70" />
            </div>
        </div>
    );
}
