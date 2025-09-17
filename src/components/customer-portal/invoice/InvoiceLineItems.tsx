import { InvoiceRes } from "@/zustand/types/invoiceT";
import { cn, formatEuro } from "@/utils/format";
import { computeFinancials, formatVatLabel, toNum } from "@/utils/productItemsUtils";
import { useMemo } from "react";

interface InvoiceLineItemsProps {
  invoice: InvoiceRes;
}

export const InvoiceLineItems = ({ invoice }: InvoiceLineItemsProps) => {
  const {
    subtotal,
    vatGroups,
    totalVat,
    discount,
    discountRaw,
    grand,
  } = useMemo(() => (invoice ? computeFinancials(invoice) : {
    subtotal: 0,
    vatGroups: {} as Record<string, { base: number; vat: number }>,
    totalVat: 0,
    discount: 0,
    discountRaw: 0,
    grand: 0,
  }), [invoice]);

  return (
    <div className="w-full min-w-[600px]">
      <table className="w-full text-sm border-separate border-spacing-0">
        <thead>
          <tr>
            <th className="text-center py-3 px-4 bg-primary/5 border-y rounded-l-md font-medium">Aantal</th>
            <th className="text-center py-3 px-4 bg-primary/5 border-y font-medium">Eenheid</th>
            <th className="text-left py-3 px-4 bg-primary/5 border-y font-medium">Product/Dienst</th>
            <th className="text-right py-3 px-4 bg-primary/5 border-y font-medium">Eenheidsprijs</th>
            <th className="text-right py-3 px-4 bg-primary/5 border-y font-medium">BTW</th>
            <th className="text-right py-3 px-4 bg-primary/5 border-y rounded-r-md font-medium">Regel totaal</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items?.map((item) => {
            const qty = item.quantity;
            const unitPrice = toNum(item.unit_price);
            const lineTotal = toNum(item.total);
            const rateLabel = formatVatLabel(item.vat_amount ?? "0");

            return (
              <tr key={item.id} className="border-t">
                <td className="px-3 py-2 text-center">{qty}</td>
                <td className="px-3 py-2">{item.unit}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-col">
                    <span className="font-medium">{item.title}</span>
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
          {(!invoice.items || invoice.items.length === 0) && (
            <tr>
              <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                Geen items
              </td>
            </tr>
          )}
        </tbody>
      </table>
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
          <div className={cn("grid grid-cols-2 justify-items-end text-sm", "text-red-600 font-medium")}>
            <span>
              Korting{" "}
              {invoice.discount_type === "percentage" || invoice.discount_type === "percent"
                ? `(${discountRaw}%)`
                : ""}
            </span>
            <span>- {formatEuro(discount)}</span>
          </div>
        )}

        <div className="grid grid-cols-2 justify-items-end font-bold text-base pt-2 border-t mt-2">
          <span>Grand Total</span>
          <span>{formatEuro(grand)}</span>
        </div>
      </div>
    </div>
  );
};

