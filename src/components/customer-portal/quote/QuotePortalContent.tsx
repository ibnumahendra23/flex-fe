
import { RefObject } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
// Break out details to mirror QuoteDetail structure
import { QuoteInfo } from "./details/QuoteInfo";
import { CustomerInfoCard } from "./customer/CustomerInfoCard";
import { WarrantySection } from "./WarrantySection";
import { Attachments } from "@/components/workagreements/customer-portal/components/Attachments";
import { Separator } from "@/components/ui/separator";
import { QuotePortalHeader } from "./QuotePortalHeader";
import { QuotationRes } from "@/zustand/types/quotationT";
import { Button } from "@/components/ui/button";
import { Printer, Download } from "lucide-react";
import { useCompanyStore } from "@/zustand/stores/companyStore";
import { CompanyInfo } from "./details/CompanyInfo";
import { PortalLineItems } from "../PortalLineItems";
import { formatIsoToDate } from "@/utils/format";
import SignaturePreview from "@/components/detail/SignaturePreview";

interface QuotePortalContentProps {
  quote: QuotationRes;
  onDownload: (leadId: string, quoteId: string) => void;
  onPrint?: () => void;
  printRef?: RefObject<HTMLDivElement>;
}

export const QuotePortalContent = ({
  quote,
  onDownload,
  onPrint,
  printRef,
}: QuotePortalContentProps) => {
  const company = useCompanyStore(s => s.company);

  return (
    <Card className="border shadow-md bg-white">
      <div ref={printRef}>
        <CardHeader className="border-b pb-6 bg-gradient-to-r from-primary/10 to-primary/5">
          <QuotePortalHeader
            quote={quote}
          />
        </CardHeader>

        <CardContent className="py-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CompanyInfo company={company} />
            <CustomerInfoCard leads={quote.leads} address={quote.address} />
          </div>

          <QuoteInfo quote={quote} />

          <PortalLineItems items={quote.items}
            summary={{
              subtotal: quote.subtotal,
              discount_type: quote.discount_type,
              discount_amount: quote.discount_amount
            }}
          />

          <SignaturePreview
            customer_signature={quote.customer_signature}
            customer_name={quote.leads?.[0]?.name}
          />

          {(quote.revisions?.length ?? 0) > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Revisieverzoeken</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {quote.revisions?.map((revision) => (
                  <div key={revision.id} className="border rounded-md p-3 bg-gray-50">
                    <p className="text-xs text-muted-foreground mb-1">
                      {revision.created_at
                        ? formatIsoToDate(revision.created_at)
                        : "Onbekende datum"}
                    </p>
                    <p className="text-sm whitespace-pre-wrap">{revision.note}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Separator className="my-8" />
          <Attachments attachments={quote.attachments} />
          <WarrantySection warranty="Op alle installatie werkzaamheden geven wij 5 jaar garantie. Op de gebruikte materialen is de fabrieksgarantie van toepassing." />
        </CardContent>
      </div>

      <CardFooter className="flex justify-between space-x-4 border-t py-6 bg-gray-50">
        <Button variant="outline"
          onClick={onPrint}
        >
          <Printer className="mr-2 h-4 w-4" />
          Afdrukken
        </Button>
        <Button variant="default" onClick={() => onDownload(quote.leads[0].id, quote.id)}>
          <Download className="mr-2 h-4 w-4" />
          Download offerte
        </Button>
      </CardFooter>
    </Card>
  );
};
