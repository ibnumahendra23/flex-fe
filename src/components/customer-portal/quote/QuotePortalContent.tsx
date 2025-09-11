
import { RefObject } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter,
} from "@/components/ui/card";
import { QuoteDetails } from "./QuoteDetails";
import { QuoteLineItems } from "./QuoteLineItems";
import { WarrantySection } from "./WarrantySection";
import { Attachments } from "@/components/workagreements/customer-portal/components/Attachments";
import { Separator } from "@/components/ui/separator";
import { QuotePortalHeader } from "./QuotePortalHeader";
import { QuotationRes } from "@/zustand/types/quotationT";
import { Button } from "@/components/ui/button";
import { Printer, Download } from "lucide-react";
import { useCompanyStore } from "@/zustand/stores/companyStore";
import { CompanyDetails } from "@/components/workagreements/customer-portal/components/CompanyDetails";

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
            <CompanyDetails company={company} />
            <QuoteDetails quote={quote} />
          </div>

          <Separator className="my-8" />

          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-4">Specificatie</h3>
            <div className="bg-gray-50 rounded-lg p-6 overflow-x-auto">
              <QuoteLineItems quote={quote} />
            </div>
          </div>

          <Separator className="my-8" />

          <div className="hidePrintContent">
            <WarrantySection warranty="Op alle installatie werkzaamheden geven wij 5 jaar garantie. Op de gebruikte materialen is de fabrieksgarantie van toepassing." />
            <Attachments attachments={quote.attachments} />
            {/* <FormProvider {...methods}>
          <GeneralTerms />
        </FormProvider> */}
          </div>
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
