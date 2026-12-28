export const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
] as const;

export const EXPENSE_CATEGORIES = [
    { value: "FOOD", label: "Food", color: "#0f766e", badgeClass: "bg-teal-50 text-teal-700 border-teal-200" },
    { value: "TRANSPORT", label: "Transport", color: "#2563eb", badgeClass: "bg-blue-50 text-blue-700 border-blue-200" },
    { value: "EDUCATION", label: "Education", color: "#4f46e5", badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200" },
    { value: "SHOPPING", label: "Shopping", color: "#9333ea", badgeClass: "bg-purple-50 text-purple-700 border-purple-200" },
    { value: "ENTERTAINMENT", label: "Entertainment", color: "#db2777", badgeClass: "bg-pink-50 text-pink-700 border-pink-200" },
    { value: "HEALTH", label: "Health", color: "#dc2626", badgeClass: "bg-rose-50 text-rose-700 border-rose-200" },
    { value: "BILLS", label: "Bills", color: "#d97706", badgeClass: "bg-amber-50 text-amber-700 border-amber-200" },
    { value: "OTHER", label: "Other", color: "#475569", badgeClass: "bg-slate-100 text-slate-700 border-slate-200" },
] as const;

export function getCategoryMeta(category: string) {
    const normalized = category.toUpperCase();
    return (
        EXPENSE_CATEGORIES.find((c) => c.value === normalized) ??
        EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1]
    );
}
