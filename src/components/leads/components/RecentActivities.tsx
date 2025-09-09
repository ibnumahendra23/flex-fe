
import React from "react";
// import { Quote, Invoice } from "@/types";
import { Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Paginated } from "@/zustand/types/apiT";
import { LeadDetailActivityRes } from "@/zustand/types/leadT";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { useNavigate } from "react-router-dom";
import QuoteStatusBadge from "../badges/QuoteStatusBadge";
import InvoiceStatusBadge from "../badges/InvoiceStatusBadge";
import WorkAgreementStatusBadge from "@/components/workagreements/WorkAgreementStatusBadge";
import { QuotationStatus } from "@/zustand/types/quotationT";
import { InvoiceStatus } from "@/zustand/types/invoiceT";
import { WorkAgreementStatus } from "@/zustand/types/workAgreementT";

interface RecentActivitiesProps {
  activities?: Paginated<LeadDetailActivityRes>;
}

export const RecentActivities: React.FC<RecentActivitiesProps> = ({ activities }) => {
  const navigate = useNavigate();
  const handleRedirect = (type: 'quote' | 'invoice' | 'agreement', id: string) => {
    switch (type) {
      case "quote":
        navigate(`/quotes/${id}`);
        break;
      case "invoice":
        navigate(`/invoices/${id}`);
        break;
      case "agreement":
        navigate(`/workagreements/${id}`);
        break;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-500" />
          Recente Activiteiten
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities?.data?.length === 0 ? (
          <div className="text-muted-foreground text-center py-8">
            Geen recente activiteiten
          </div>
        ) : (
          <div className="space-y-3">
            {activities?.data.map((activity) => {
              const handleNumber = () => {
                switch (activity.type) {
                  case 'quote':
                    return `Offerte ${activity.activities.quote_number}`;
                  case 'invoice':
                    return `Factuur ${activity.activities.invoice_number}`;
                  case 'agreement':
                    return `Overeenkomst ${activity.activities.agreement_number}`;
                }
              };

              const handleBadge = () => {
                switch (activity.type) {
                  case 'quote':
                    return <QuoteStatusBadge status={activity.activities.status as QuotationStatus} />;
                  case 'invoice':
                    return <InvoiceStatusBadge status={activity.activities.status as InvoiceStatus} />;
                  case 'agreement':
                    return <WorkAgreementStatusBadge status={activity.activities.status as WorkAgreementStatus} />;
                  default:
                    return null;
                }
              };

              return (
                <div
                  key={activity.id}
                  className="bg-white p-4 rounded-md border border-gray-100 cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => handleRedirect(activity.type, activity.activities.id)}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">
                        {handleNumber()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatIsoToDate(activity.created_at)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatEuro(activity.activities.total_amount)}</p>
                      {handleBadge()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
