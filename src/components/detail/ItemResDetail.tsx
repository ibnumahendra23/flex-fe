import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatEuro } from "@/utils/format";
import { computeVatGroups, formatVatLabel, toNum } from "@/utils/productItemsUtils";
import { QuotationItemRes } from "@/zustand/types/quotationT";
import SignaturePreview from "./SignaturePreview";

interface ItemResDetailProps {
    items: QuotationItemRes[];
    summary: {
        subtotal: number;
        discount_type: string;
        discount_amount: string;
    }
    customer_signature?: string | null | undefined;
    customer_name?: string | null | undefined;
}

export default function ItemResDetail({ items, summary, customer_signature, customer_name }: ItemResDetailProps) {
    const subtotalItems = items.reduce((acc, it) => acc + toNum(it.total), 0);
    const subtotal = items.length > 0 ? subtotalItems : toNum(summary.subtotal);

    const vatGroups = computeVatGroups(items);
    const totalVat = Object.values(vatGroups).reduce((acc, g) => acc + g.vat, 0);

    const discountRaw = toNum(summary.discount_amount);

    const subTotalWithVat = subtotal + totalVat;
    const discount =
        (summary.discount_type === "percentage" || summary.discount_type === "percent")
            ? subTotalWithVat * (discountRaw / 100)
            : discountRaw;
    const grand = subtotal + totalVat - discount;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Products</CardTitle>
                <CardDescription>Overzicht producten en diensten</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="w-full overflow-x-auto rounded-md border">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-3 py-2 w-16 text-left">Aantal</th>
                                <th className="px-3 py-2 w-24 text-left">Eenheid</th>
                                <th className="px-3 py-2 text-left">Product/Dienst</th>
                                <th className="px-3 py-2 w-32 text-right">Eenheidsprijs</th>
                                <th className="px-3 py-2 w-20 text-right">BTW %</th>
                                <th className="px-3 py-2 w-32 text-right">Regel totaal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items?.map((item) => {
                                const qty = item.quantity;
                                const unitPrice = toNum(item.unit_price);
                                const lineTotal = toNum(item.total);
                                const rateLabel = formatVatLabel(item.vat_amount ?? "0");

                                return (
                                    <tr key={item.id} className="border-t">
                                        <td className="px-3 py-2 text-center">{String(qty).replace(".00", "")}</td>
                                        <td className="px-3 py-2">{item.unit}</td>
                                        <td className="px-3 py-2">
                                            <div className="flex flex-col">
                                                <span className="font-medium">{item.title} {item.product_id && item.product_title && `(${item.product_title})`}</span>
                                                {item.description && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {item.description}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-3 py-2 text-right">{formatEuro(unitPrice)}</td>
                                        <td className="px-3 py-2 text-right">{rateLabel}</td>
                                        <td className="px-3 py-2 text-right">{formatEuro(lineTotal)}</td>
                                    </tr>
                                );
                            })}
                            {(!items || items.length === 0) && (
                                <tr>
                                    <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                                        Geen items
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 ml-auto w-full max-w-xs space-y-1">
                    <div className="grid grid-cols-2 justify-items-end text-sm">
                        <span>Subtotal (excl. BTW)</span>
                        <span>{formatEuro(subtotal)}</span>
                    </div>
                    {Object.entries(vatGroups)
                        .sort(([a], [b]) => Number(a) - Number(b))
                        .map(([rateKey, g]) => (
                            <div key={rateKey} className="grid grid-cols-2 justify-items-end text-sm">
                                <span>BTW {formatVatLabel(rateKey)}</span>
                                <span>{formatEuro(g.vat)}</span>
                            </div>
                        ))}
                    <div className="grid grid-cols-2 justify-items-end text-sm">
                        <span>Totaal incl. BTW</span>
                        <span>{formatEuro(subtotal + totalVat)}</span>
                    </div>
                    {discount > 0 && (
                        <div className="grid grid-cols-2 justify-items-end text-sm text-red-600 font-medium">
                            <span>
                                Korting{" "}
                                {summary.discount_type === "percentage" || summary.discount_type === "percent"
                                    ? `(${discountRaw}%)`
                                    : ""}
                            </span>
                            <span>- {formatEuro(discount)}</span>
                        </div>
                    )}
                    <div className="grid grid-cols-2 justify-items-end font-bold text-base">
                        <span>Grand Total</span>
                        <span>{formatEuro(grand)}</span>
                    </div>
                </div>

                <SignaturePreview
                    customer_signature={customer_signature}
                    customer_name={customer_name}
                />
            </CardContent>
        </Card>
    )
}