
import { FileText } from "lucide-react";
import { QuotationRes } from "@/zustand/types/quotationT";
import { formatIsoToDate } from "@/utils/format";
import QuoteStatusBadge from "@/components/leads/badges/QuoteStatusBadge";

interface QuotePortalHeaderProps {
  quote: QuotationRes;
}

export const QuotePortalHeader = ({ quote }: QuotePortalHeaderProps) => {
  // const statusBadge = useQuoteStatusBadge(status);

  return (
    <div className="flex justify-between items-start">
      <div>
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          Offerte {quote.quote_number}
        </h2>
        <p className="text-muted-foreground mt-1">Bewerkt op {formatIsoToDate(quote.created_at)}</p>
      </div>
      {quote.status && <QuoteStatusBadge status={quote.status} />}
    </div>
  );
};
