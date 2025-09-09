
import React from "react";
import { Clock } from "lucide-react";
// import { QuoteStatusBadge } from "../badges/QuoteStatusBadge";
// import { QuoteDetailsDialog } from "../dialogs/QuoteDetailsDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QuotationRes } from "@/zustand/types/quotationT";
import QuoteStatusBadge from "../badges/QuoteStatusBadge";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { Paginated } from "@/zustand/types/apiT";
import { useNavigate } from "react-router-dom";

interface ActiveQuotesProps {
  quotations?: Paginated<QuotationRes>;
}

export const ActiveQuotes: React.FC<ActiveQuotesProps> = ({ quotations }) => {
  const navigate = useNavigate();
  const handleDetail = (quoteId: string) => {
    navigate(`/quotes/${quoteId}`);
  }

  if (!quotations) {
    return null;
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="h-5 w-5 text-amber-500" />
          Lopende Offertes
        </CardTitle>
      </CardHeader>
      <CardContent>
        {quotations?.data?.length > 0 ? (
          <div className="space-y-3">
            {quotations?.data.map(quote => (
              <div
                key={quote.id}
                className="bg-white p-4 rounded-md border border-gray-100 cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => handleDetail(quote.id)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{quote.description}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatIsoToDate(quote.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg text-primary">
                      {formatEuro(quote.total_amount)}
                    </p>
                    <QuoteStatusBadge status={quote.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-muted-foreground text-center py-8">
            Geen lopende offertes
          </div>
        )}
      </CardContent>

      {/* {selectedQuote && (
        <QuoteDetailsDialog
          quote={selectedQuote}
          open={Boolean(selectedQuote)}
          onOpenChange={(open) => !open && setSelectedQuote(null)}
        />
      )} */}
    </Card>
  );
};
