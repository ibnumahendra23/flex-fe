import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { ExternalLink, Pencil, Share } from "lucide-react";
import { useGetInvoice } from "@/zustand/hooks/useInvoice";
import { formatIsoToDate } from "@/utils/format";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { InvoiceRes, invoiceStatusMap } from "@/zustand/types/invoiceT";
import DetailSkeleton from "./DetailSkeleton";
import DetailNotFound from "./DetailNotFound";
import { DetailHeader } from "./DetailHeader";
import LeadResDetail from "@/components/detail/LeadResDetail";
import InvoiceResDetail from "@/components/detail/InvoiceResDetail";
import ItemResDetail from "@/components/detail/ItemResDetail";
import { VisitResDetail } from "@/components/detail/VisitResDetail";
import AttachmentResDetail from "@/components/detail/AttachmentResDetail";
import { usePermission } from "@/hooks/usePermission";

const InvoiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { can } = usePermission();

  const canUpdate = can(["sale", "invoice"], "update");
  const canRead = can(["sale", "invoice"], "read");

  const [modal, setModal] = useState({ email: false });

  const getInvoiceZ = useGetInvoice(id || "");
  const invoice = getInvoiceZ.data?.result as InvoiceRes | undefined;

  const handleEdit = () => {
    if (!canUpdate) return;
    navigate(`/invoices/edit/${id}`);
  };

  const handleSendEmailModal = () => {
    if (!canUpdate) return;
    setModal((prev) => ({ ...prev, email: true }));
  };

  const handleRedirectPortal = () => {
    window.open(
      `/portal/${getInvoiceZ?.data?.result.leads[0].id}/invoices/${id}`,
      "_blank"
    );
  };

  if (getInvoiceZ.isLoading) return <DetailSkeleton />;
  if (!invoice) return <DetailNotFound title="Factuur niet gevonden." />;
  if (!canRead) return <DetailNotFound title="Geen toegang" />;

  return (
    <Layout>
      <DetailHeader
        title={`Factuur ${invoice?.invoice_number}`}
        description={`Bewerkt op ${formatIsoToDate(invoice?.created_at)}`}
        redirectBack={'/invoices'}
        extraButtons={
          <>
            {invoice.status !== invoiceStatusMap.concept.value && (
              <Button
                variant="outline"
                onClick={handleRedirectPortal}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Naar klantportaal
              </Button>
            )}
            {canUpdate && invoice.status === invoiceStatusMap.concept.value && (
              <Button variant="outline" onClick={handleEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                Bewerken
              </Button>
            )}
            {canUpdate && (invoice.status === invoiceStatusMap.concept.value ||
              invoice.status === invoiceStatusMap.sent.value) && (
                <Button onClick={handleSendEmailModal}>
                  <Share className="mr-2 h-4 w-4" />
                  {invoice.status === invoiceStatusMap.concept.value
                    ? "Verzenden"
                    : "Opnieuw verzenden"}
                </Button>
              )}
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LeadResDetail leads={invoice.leads} address={invoice.address} />
        <InvoiceResDetail invoice={invoice} />
      </div>

      {/* Items table */}
      <ItemResDetail
        items={invoice.items}
        summary={{
          subtotal: invoice.subtotal,
          discount_type: invoice.discount_type,
          discount_amount: invoice.discount_amount
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AttachmentResDetail
          attachments={invoice.attachments}
          type={"invoice"}
        />
        <VisitResDetail id="" />
      </div>

      <SendEmailDialog
        open={modal.email}
        onOpenChange={(open) => setModal({ ...modal, email: open })}
        type={emailSendTypeMap.invoices.value}
        queryKey={emailSendTypeMap.invoices.key}
        defaultData={{
          email: invoice.leads?.[0]?.email || "",
          name: invoice.leads?.[0]?.name || "",
          reference: invoice.invoice_number || "",
          date: invoice.payment_date || "",
        }}
      />
    </Layout>
  );
};

export default InvoiceDetail;
