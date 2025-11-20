import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, ExternalLink, Pencil, Share } from "lucide-react";
import { useGetQuotation } from "@/zustand/hooks/useQuotation";
import { formatIsoToDate } from "@/utils/format";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { quotationStatusMap } from "@/zustand/types/quotationT";
import LeadResDetail from "@/components/detail/LeadResDetail";
import QuoteResDetail from "@/components/detail/QuoteResDetail";
import ItemResDetail from "@/components/detail/ItemResDetail";
import DetailSkeleton from "./DetailSkeleton";
import DetailNotFound from "./DetailNotFound";
import { DetailHeader } from "./DetailHeader";
import { VisitResDetail } from "@/components/detail/VisitResDetail";
import AttachmentResDetail from "@/components/detail/AttachmentResDetail";
import { usePermission } from "@/hooks/usePermission";
import { downloadQuotationPdf } from "@/utils/downloadQuotationPdf";

const QuoteDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can } = usePermission();

  const canUpdate = can(["sale", "quotation"], "update");
  const canRead = can(["sale", "quotation"], "read");

  const [modal, setModal] = useState({ email: false });

  const getQuoteZ = useGetQuotation(id || "");
  const quote = getQuoteZ.data?.result;
  const primaryLeadId = quote?.leads?.[0]?.id;

  const handleEdit = () => {
    if (!canUpdate) return;
    navigate(`/quotes/edit/${id}`);
  };

  const handleDownload = async () => {
    if (!primaryLeadId || !quote?.id) return;
    try {
      await downloadQuotationPdf(primaryLeadId, quote.id);
    } catch (error) {
      console.error("Error downloading quotation:", error);
    }
  };

  const handleSendEmailModal = () => {
    if (!canUpdate) return;
    setModal((prev) => ({ ...prev, email: true }));
  };

  const handleRedirectPortal = () => {
    window.open(
      `/portal/${getQuoteZ?.data?.result.leads[0].id}/quotes/${id}`,
      "_blank"
    );
  };

  if (getQuoteZ.isLoading) return <DetailSkeleton />;
  if (!quote) return <DetailNotFound title="Offerte niet gevonden." />;
  if (!canRead) return <DetailNotFound title="Geen toegang" />;

  return (
    <>
      <Layout>
        <DetailHeader
          title={`Offerte ${quote.quote_number}`}
          description={`Bewerkt op ${formatIsoToDate(quote.created_at)}`}
          redirectBack={'/quotes'}
          extraButtons={
            <>
              {quote.status !== quotationStatusMap.concept.value && (
                <Button
                  variant="outline"
                  onClick={handleRedirectPortal}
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
                Download offerte
              </Button>
              {canUpdate && ![quotationStatusMap.accepted.value, quotationStatusMap.rejected.value].includes(quote.status) && (
                <Button variant="outline" onClick={handleEdit}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Bewerken
                </Button>
              )}
              {canUpdate && (quote.status === quotationStatusMap.concept.value || quote.status === quotationStatusMap.sent.value || quote.status === quotationStatusMap.revised.value) && (
                <Button onClick={handleSendEmailModal}>
                  <Share className="mr-2 h-4 w-4" />
                  {quote.status === quotationStatusMap.concept.value ? "Verzenden" : "Opnieuw verzenden"}
                </Button>
              )}
            </>
          }
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LeadResDetail leads={quote.leads} address={quote.address} />
          <QuoteResDetail quote={quote} />
        </div>
        <ItemResDetail
          items={quote.items}
          summary={{
            subtotal: quote.subtotal,
            discount_type: quote.discount_type,
            discount_amount: quote.discount_amount
          }}
          customer_signature={quote.customer_signature}
          customer_name={quote.leads?.[0]?.name}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <AttachmentResDetail
            attachments={quote.attachments}
            type={"quotation"}
          />
          <VisitResDetail id="" />
        </div>

        {(quote.revisions?.length ?? 0) > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Laatste revisies</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {quote.revisions?.map((revision) => (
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
          type={emailSendTypeMap.quotes.value}
          queryKey={emailSendTypeMap.quotes.key}
          defaultData={{
            email: quote.leads?.[0]?.email || "",
            name: quote.leads?.[0]?.name || "",
            reference: quote.quote_number || "",
            date: quote.planned_start_date || "",
          }}
        />
      </Layout>
    </>
  );
};

export default QuoteDetail;
