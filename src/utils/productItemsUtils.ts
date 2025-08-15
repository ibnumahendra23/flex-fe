/** ===== Helpers ===== */

import { QuotationItemRes, QuotationRes } from "@/zustand/types/quotationT";

// Safe number parse
export const toNum = (val?: string | number | null): number =>
    typeof val === "number" ? val : val ? parseFloat(val) : 0;

// Compute VAT grouped per rate from items (assumes line totals are excl. VAT)
export function computeVatGroups(items: QuotationItemRes[]): Record<string, { base: number; vat: number }> {
    const groups: Record<string, { base: number; vat: number }> = {};
    for (const it of items) {
        const base = toNum(it.total);
        const rateStr = (it.vat_amount ?? "0").trim(); // backend provides rate as "21.00"
        const key = rateStr; // keep as "21.00" for label, you can format later
        const rate = toNum(rateStr);

        if (!groups[key]) groups[key] = { base: 0, vat: 0 };
        groups[key].base += base;
        groups[key].vat += base * (rate / 100);
    }
    return groups;
}

export function formatVatLabel(rateKey: string): string {
    // "21.00" -> "21 %"
    const n = toNum(rateKey);
    return `${n % 1 === 0 ? n.toFixed(0) : n}%`;
}

// Compute derived financials from items + discount
export function computeFinancials(quote: QuotationRes) {
    const items = quote.items ?? [];

    // Subtotal excl. VAT from items (fallback to backend subtotal if empty)
    const subtotalItems = items.reduce((acc, it) => acc + toNum(it.total), 0);
    const subtotal = items.length > 0 ? subtotalItems : toNum(quote.subtotal);

    const vatGroups = computeVatGroups(items);
    const totalVat = Object.values(vatGroups).reduce((acc, g) => acc + g.vat, 0);

    const discountRaw = toNum(quote.discount_amount);
    const discount =
        (quote.discount_type === "percentage" || quote.discount_type === "percent")
            ? subtotal * (discountRaw / 100)
            : discountRaw;

    const grand = subtotal + totalVat - discount;

    return {
        subtotal,
        vatGroups,
        totalVat,
        discount,
        discountRaw,
        grand,
    };
}
