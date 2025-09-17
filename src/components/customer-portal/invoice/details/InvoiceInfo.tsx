import { Card } from "@/components/ui/card";
import { InvoiceRes } from "@/zustand/types/invoiceT";
import { formatIsoToDate } from "@/utils/format";

interface InvoiceInfoProps {
  invoice: InvoiceRes;
}

export const InvoiceInfo = ({ invoice }: InvoiceInfoProps) => {
  return (
    <Card className="p-4">
      <div className="grid grid-cols-12 gap-4 text-[14px]">
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Factuurdatum</p>
          <p className="font-medium">{formatIsoToDate(invoice.payment_date) ?? "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Vervaldatum</p>
          <p className="font-medium">{formatIsoToDate(invoice.expiration_date) ?? "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Omschrijving</p>
          <p className="font-medium whitespace-pre-wrap">{invoice.description || "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Notities</p>
          <p className="font-medium whitespace-pre-wrap">{invoice.notes || "-"}</p>
        </div>
      </div>
    </Card>
  );
};

