import { FileText } from "lucide-react";
import { InvoiceRes } from "@/zustand/types/invoiceT";
import InvoiceStatusBadge from "@/components/leads/badges/InvoiceStatusBadge";
import { formatIsoToDate } from "@/utils/format";

interface InvoicePortalHeaderProps {
  invoice: InvoiceRes;
}

export const InvoicePortalHeader = ({ invoice }: InvoicePortalHeaderProps) => {
  return (
    <div className="flex justify-between items-start">
      <div>
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Factuur {invoice.invoice_number}
        </h2>
        <p className="text-muted-foreground mt-1">Bewerkt op {formatIsoToDate(invoice.created_at)}</p>
      </div>
      {invoice.status && <InvoiceStatusBadge status={invoice.status} />}
    </div>
  );
};

