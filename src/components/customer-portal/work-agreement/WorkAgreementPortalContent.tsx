import { RefObject } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Printer, Download } from "lucide-react";
import { WorkAgreementRes } from "@/zustand/types/workAgreementT";
import { useCompanyStore } from "@/zustand/stores/companyStore";
import { AgreementInfo } from "@/components/workagreements/customer-portal/components/AgreementInfo";
import { WorkDescription } from "@/components/workagreements/customer-portal/components/WorkDescription";
import { ExclusionsCard } from "@/components/workagreements/customer-portal/components/ExclusionsCard";
import { Attachments } from "@/components/workagreements/customer-portal/components/Attachments";
import { WorkAgreementPortalHeader } from "./WorkAgreementPortalHeader";
import { CustomerInfoCard } from "../quote/customer/CustomerInfoCard";
import { CompanyInfo } from "../quote/details/CompanyInfo";
import { PortalLineItems } from "../PortalLineItems";
import { PaymentTermsCard } from "@/components/workagreements/customer-portal/components/ProvisionsCard";
import { WarrantySection } from "../quote/WarrantySection";
import SignaturePreview from "@/components/detail/SignaturePreview";
import { formatIsoToDate } from "@/utils/format";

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
  const primaryLeadId = agreement.leads?.[0]?.id;

  return (
    <Card className="border shadow-md bg-white">
      <div ref={printRef}>
        <CardHeader className="border-b pb-6 bg-gradient-to-r from-primary/10 to-primary/5">
          <WorkAgreementPortalHeader agreement={agreement} />
        </CardHeader>

        <CardContent className="py-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CustomerInfoCard leads={agreement.leads} address={agreement.address} />
            <AgreementInfo workAgreement={agreement} />
          </div>

          <CompanyInfo company={company} />
          <WorkDescription general_term_conditions={agreement.general_term_conditions} />
          <PortalLineItems items={agreement.items}
            summary={{
              subtotal: agreement.subtotal,
              discount_type: agreement.discount_type,
              discount_amount: agreement.discount_amount
            }}
          />
          <SignaturePreview
            customer_signature={agreement.customer_signature}
            customer_name={agreement.leads?.[0]?.name}
          />
          {(agreement.revisions?.length ?? 0) > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Revisieverzoeken</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {agreement.revisions?.map((revision) => (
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
          <ExclusionsCard exclusions={agreement.exclusions} />
          <PaymentTermsCard payment={agreement.payment} />

          <Separator className="my-8" />

          <Attachments attachments={agreement.attachments} />
          <WarrantySection warranty={`Op alle werkzaamheden geven wij ${agreement.warranty || 0} jaar garantie. Op de gebruikte materialen is de fabrieksgarantie van toepassing.`} />
        </CardContent>
      </div>

      <CardFooter className="flex justify-between space-x-4 border-t py-6 bg-gray-50">
        <Button variant="outline" onClick={onPrint}>
          <Printer className="mr-2 h-4 w-4" />
          Afdrukken
        </Button>
        <Button
          variant="default"
          onClick={() => primaryLeadId && onDownload(primaryLeadId, agreement.id)}
          disabled={!primaryLeadId}
        >
          <Download className="mr-2 h-4 w-4" />
          Download overeenkomst
        </Button>
      </CardFooter>
    </Card>
  );
};
