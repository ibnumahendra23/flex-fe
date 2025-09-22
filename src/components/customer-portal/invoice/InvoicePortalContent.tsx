import { RefObject } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Printer, Download } from "lucide-react";
import { InvoiceRes } from "@/zustand/types/invoiceT";
import { InvoicePortalHeader } from "./InvoicePortalHeader";
import { CustomerInfoCard } from "@/components/customer-portal/quote/customer/CustomerInfoCard";
import { InvoiceInfo } from "./details/InvoiceInfo";
import { CompanyInfo } from "@/components/customer-portal/quote/details/CompanyInfo";
import { useCompanyStore } from "@/zustand/stores/companyStore";
import { InvoiceLineItems } from "./InvoiceLineItems";
import { Attachments } from "@/components/workagreements/customer-portal/components/Attachments";

interface InvoicePortalContentProps {
  invoice: InvoiceRes;
  onDownload: (leadId: string, invoiceId: string) => void;
  onPrint?: () => void;
  printRef?: RefObject<HTMLDivElement>;
}

export const InvoicePortalContent = ({
  invoice,
  onDownload,
  onPrint,
  printRef,
}: InvoicePortalContentProps) => {
  const company = useCompanyStore(s => s.company);
  return (
    <Card className="border shadow-md bg-white">
      <div ref={printRef}>
        <CardHeader className="border-b pb-6 bg-gradient-to-r from-primary/10 to-primary/5">
          <InvoicePortalHeader invoice={invoice} />
        </CardHeader>

        <CardContent className="py-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CustomerInfoCard leads={invoice.leads} address={invoice.address} />
            <InvoiceInfo invoice={invoice} />
          </div>

          <CompanyInfo company={company} />

          <Separator className="my-8" />

          <div>
            <h3 className="text-lg font-medium text-gray-800 mb-4">Specificatie</h3>
            <div className="bg-gray-50 rounded-lg p-6 overflow-x-auto">
              <InvoiceLineItems invoice={invoice} />
            </div>
          </div>

          <Separator className="my-8" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 hidePrintContent">
            <Attachments attachments={invoice.attachments} />
          </div>
        </CardContent>
      </div>

      <CardFooter className="flex justify-between space-x-4 border-t py-6 bg-gray-50">
        <Button variant="outline" onClick={onPrint}>
          <Printer className="mr-2 h-4 w-4" />
          Afdrukken
        </Button>
        <Button variant="default" onClick={() => onDownload(invoice.leads[0].id, invoice.id)}>
          <Download className="mr-2 h-4 w-4" />
          Download factuur
        </Button>
      </CardFooter>
    </Card>
  );
};
