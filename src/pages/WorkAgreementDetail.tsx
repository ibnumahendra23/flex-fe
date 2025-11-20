
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, ExternalLink, Pencil, Share } from "lucide-react";
import { useGetWorkAgreement } from "@/zustand/hooks/useWorkAgreement";
import { useState } from "react";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { formatIsoToDate } from "@/utils/format";
import { WorkAgreementStatusMap } from "@/zustand/types/workAgreementT";
import DetailSkeleton from "./DetailSkeleton";
import DetailNotFound from "./DetailNotFound";
import { DetailHeader } from "./DetailHeader";
import LeadResDetail from "@/components/detail/LeadResDetail";
import WorkAgreementResDetail from "@/components/detail/WorkAgreementResDetail";
import ItemResDetail from "@/components/detail/ItemResDetail";
import { VisitResDetail } from "@/components/detail/VisitResDetail";
import AttachmentResDetail from "@/components/detail/AttachmentResDetail";
import ExclusionResDetail from "@/components/detail/ExclusionResDetail";
import PaymentTermsResDetail from "@/components/detail/PaymentTermsResDetail";
import AgreementResDetail from "@/components/detail/AgreementResDetail";
import { usePermission } from "@/hooks/usePermission";
import { downloadWorkAgreementPdf } from "@/utils/downloadWorkAgreementPdf";

const WorkAgreementDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can } = usePermission();

  const canUpdate = can(["sale", "workagreement"], "update");
  const canRead = can(["sale", "workagreement"], "read");

  const getWorkAgreementZ = useGetWorkAgreement(id || "");
  const agreement = getWorkAgreementZ.data?.result;
  const primaryLeadId = agreement?.leads?.[0]?.id;

  const [modal, setModal] = useState({
    email: false,
  })

  const handleEdit = () => {
    if (!canUpdate) return;
    navigate(`/work-agreements/edit/${id}`);
  };

  const handleSendEmailModal = () => {
    if (!canUpdate) return;
    setModal((prev) => ({ ...prev, email: true }));
  };

  const handleDownload = async () => {
    if (!primaryLeadId || !agreement?.id) return;
    try {
      await downloadWorkAgreementPdf(primaryLeadId, agreement.id);
    } catch (error) {
      console.error("Error downloading work agreement:", error);
    }
  };

  const canOpenPortal = agreement?.status !== WorkAgreementStatusMap.concept.value;

  const handleRedirectPortal = () => {
    if (!primaryLeadId || !id || !canOpenPortal) return;
    window.open(`/portal/${primaryLeadId}/work-agreements/${id}`, "_blank");
  };

  if (getWorkAgreementZ.isPending) return <DetailSkeleton />;
  if (!agreement) return <DetailNotFound title="Werkovereenkomst niet gevonden." />;
  if (!canRead) return <DetailNotFound title="Geen toegang" />;

  return (
    <>
      <Layout>
        <DetailHeader
          title={`Werkovereenkomst ${agreement?.agreement_number}`}
          description={`Bewerkt op ${formatIsoToDate(agreement?.created_at)}`}
          redirectBack={'/work-agreements'}
          extraButtons={
            <>
              {canOpenPortal && (
                <Button
                  variant="outline"
                  onClick={handleRedirectPortal}
                  disabled={!primaryLeadId}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Naar klantportaal
                </Button>
              )}
              <Button
                variant="outline"
                onClick={handleDownload}
                disabled={!primaryLeadId}
              >
                <Download className="mr-2 h-4 w-4" />
                Download overeenkomst
              </Button>
              {canUpdate && ![WorkAgreementStatusMap.accepted.value, WorkAgreementStatusMap.rejected.value].includes(agreement.status) && (
                <Button variant="outline" onClick={handleEdit}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Bewerken
                </Button>
              )}
              {canUpdate && (agreement.status === WorkAgreementStatusMap.concept.value || agreement.status === WorkAgreementStatusMap.sent.value) && (
                <Button onClick={handleSendEmailModal}>
                  <Share className="mr-2 h-4 w-4" />
                  {agreement.status === WorkAgreementStatusMap.concept.value ? "Verzenden" : "Opnieuw verzenden"}
                </Button>
              )}
            </>
          }
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LeadResDetail leads={agreement.leads} address={agreement.address} />
          <WorkAgreementResDetail workAgreement={agreement} />
        </div>
        <AgreementResDetail general_term_conditions={agreement.general_term_conditions} />
        <ItemResDetail
          items={agreement.items}
          summary={{
            subtotal: agreement.subtotal,
            discount_type: agreement.discount_type,
            discount_amount: agreement.discount_amount
          }}
          customer_signature={agreement.customer_signature}
          customer_name={agreement.leads?.[0]?.name}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ExclusionResDetail exclusions={agreement.exclusions} />
          <PaymentTermsResDetail payment={agreement.payment} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AttachmentResDetail
            attachments={agreement.attachments}
            type={"agreement"}
          />
          <VisitResDetail id="" />
        </div>

        {(agreement.revisions?.length ?? 0) > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Laatste revisies</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {agreement.revisions?.map((revision) => (
                <div key={revision.id} className="border rounded-md p-3 bg-muted/20">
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

        <SendEmailDialog
          open={modal.email}
          onOpenChange={(open) => setModal({ ...modal, email: open })}
          type={emailSendTypeMap.agreements.value}
          queryKey={emailSendTypeMap.agreements.key}
          defaultData={{
            email: agreement?.leads[0]?.email || "",
            name: agreement?.leads[0]?.name || "",
            reference: agreement?.agreement_number || "",
            date: agreement?.start_date || "",
          }}
        />
      </Layout>
    </>
  );
};

export default WorkAgreementDetail;
