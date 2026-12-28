export function formatCurrency(
    value: number,
    options?: { showDecimals?: boolean }
): string {
    const safeValue = Number.isFinite(value) ? value : 0;
    const showDecimals = options?.showDecimals ?? false;

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: showDecimals ? 2 : 0,
        maximumFractionDigits: showDecimals ? 2 : 2,
    }).format(safeValue);
}

export function formatDate(dateString: string): string {
    if (!dateString) return "—";
    const parsed = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
        return dateString;
    }
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(parsed);
}
