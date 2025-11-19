
import { QuotationRes } from "@/zustand/types/quotationT";
import { formatIsoToDate } from "@/utils/format";
import { Card } from "@/components/ui/card";

interface QuoteInfoProps {
  quote: QuotationRes;
}

export const QuoteInfo = ({ quote }: QuoteInfoProps) => {
  return (
    <Card className="p-4">
      <div className="grid grid-cols-12 gap-4 text-[14px]">
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Geplande startdatum</p>
          <p className="font-medium">{formatIsoToDate(quote.planned_start_date) ?? "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Vervaldatum</p>
          <p className="font-medium">{formatIsoToDate(quote.expiration_date) ?? "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Omschrijving</p>
          <p className="font-medium whitespace-pre-wrap">{quote.description || "-"}</p>
        </div>
        <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Notities</p>
          <p className="font-medium whitespace-pre-wrap">{quote.notes || "-"}</p>
        </div>
      </div>
    </Card>
  );
};
