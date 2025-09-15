import { InvoiceRes } from "@/zustand/types/invoiceT";
import { QuotationItemRes, QuotationRes } from "@/zustand/types/quotationT";
import { WorkAgreementRes } from "@/zustand/types/workAgreementT";

export const toNum = (val?: string | number | null): number =>
    typeof val === "number" ? val : val ? parseFloat(val) : 0;

export function computeVatGroups(items: QuotationItemRes[]): Record<string, { base: number; vat: number }> {
    const groups: Record<string, { base: number; vat: number }> = {};
    for (const it of items) {
        const base = toNum(it.total);
        const rateStr = (it.vat_amount ?? "0").trim();
        const key = rateStr;
        const rate = toNum(rateStr);

        if (!groups[key]) groups[key] = { base: 0, vat: 0 };
        groups[key].base += base;
        groups[key].vat += base * (rate / 100);
    }
    return groups;
}

export function formatVatLabel(rateKey: string): string {
    const n = toNum(rateKey);
    // Replace dot with comma for decimal separator
    const formatted = n % 1 === 0 ? n.toFixed(0) : n.toString().replace('.', ',');
    return `${formatted}%`;
}


export function computeFinancials(data: QuotationRes | WorkAgreementRes | InvoiceRes) {
    const items = data.items ?? [];

    const subtotalItems = items.reduce((acc, it) => acc + toNum(it.total), 0);
    const subtotal = items.length > 0 ? subtotalItems : toNum(data.subtotal);

    const vatGroups = computeVatGroups(items);
    const totalVat = Object.values(vatGroups).reduce((acc, g) => acc + g.vat, 0);

    const discountRaw = toNum(data.discount_amount);
    const discount =
        (data.discount_type === "percentage" || data.discount_type === "percent")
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
