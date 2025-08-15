
import { Calendar } from "lucide-react";
import { QuotationRes } from "@/zustand/types/quotationT";
import { formatIsoToDate } from "@/utils/format";

interface QuoteDatesInfoProps {
  quote: QuotationRes;
}

export const QuoteDatesInfo = ({ quote }: QuoteDatesInfoProps) => {
  return (
    <div>
      <h3 className="text-sm font-medium text-gray-500 mb-2">Offerte details</h3>
      <div className="bg-white border rounded-md p-4 shadow-sm hover:shadow-md transition-shadow space-y-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <span>Datum: {formatIsoToDate(quote.created_at)}</span>
        </div>
        {quote.planned_start_date && (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span>Geplande startdatum: {formatIsoToDate(quote.planned_start_date)}</span>
          </div>
        )}
      </div>
    </div>
  );
};
