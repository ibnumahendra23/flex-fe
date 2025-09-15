import { RefObject } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Printer, Download } from "lucide-react";
import { WorkAgreementRes } from "@/zustand/types/workAgreementT";
import { useCompanyStore } from "@/zustand/stores/companyStore";
import { CompanyDetails } from "@/components/workagreements/customer-portal/components/CompanyDetails";
import { AgreementDetails } from "@/components/workagreements/customer-portal/components/AgreementDetails";
import { WorkDescription } from "@/components/workagreements/customer-portal/components/WorkDescription";
import { ProvisionsCard } from "@/components/workagreements/customer-portal/components/ProvisionsCard";
import { ExclusionsCard } from "@/components/workagreements/customer-portal/components/ExclusionsCard";
import { Attachments } from "@/components/workagreements/customer-portal/components/Attachments";
import { WorkAgreementPortalHeader } from "./WorkAgreementPortalHeader";

interface WorkAgreementPortalContentProps {
  agreement: WorkAgreementRes;
  onDownload: (leadId: string, agreementId: string) => void;
  onPrint?: () => void;
  printRef?: RefObject<HTMLDivElement>;
}

export const WorkAgreementPortalContent = ({
  agreement,
  onDownload,
  onPrint,
  printRef,
}: WorkAgreementPortalContentProps) => {
  const company = useCompanyStore((s) => s.company);

  return (
    <Card className="border shadow-md bg-white">
      <div ref={printRef}>
        <CardHeader className="border-b pb-6 bg-gradient-to-r from-primary/10 to-primary/5">
          <WorkAgreementPortalHeader agreement={agreement} />
        </CardHeader>

        <CardContent className="py-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CompanyDetails company={company} />
            <AgreementDetails
              workAgreement={{
                totalAmount: Number(agreement.total_amount ?? 0),
                startDate: agreement.start_date,
                warranty: String(agreement.warranty ?? ""),
              }}
              formatCurrency={(n) => new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(n)}
            />
          </div>

          <Separator className="my-8" />

          <WorkDescription description={agreement.description_work} />

          <ProvisionsCard provisions={[]} />

          <ExclusionsCard exclusions={agreement.exclusions?.map((e) => e.description) ?? []} />

          <div className="hidePrintContent">
            <Attachments attachments={agreement.attachments} />
          </div>
        </CardContent>
      </div>

      <CardFooter className="flex justify-between space-x-4 border-t py-6 bg-gray-50">
        <Button variant="outline" onClick={onPrint}>
          <Printer className="mr-2 h-4 w-4" />
          Afdrukken
        </Button>
        <Button variant="default" onClick={() => onDownload(agreement.leads[0].id, agreement.id)}>
          <Download className="mr-2 h-4 w-4" />
          Download overeenkomst
        </Button>
      </CardFooter>
    </Card>
  );
};
