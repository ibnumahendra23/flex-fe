import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Pencil, Share } from "lucide-react";
import { useGetInvoice } from "@/zustand/hooks/useInvoice";
import { formatIsoToDate } from "@/utils/format";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { InvoiceRes, invoiceStatusMap } from "@/zustand/types/invoiceT";
import { ListUrlItem } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import FileViewer from "@/components/ui/file-viewer/FileViewer";
import { handlePreviewFile } from "@/components/ui/drop-zone-alpha/preview";
import { AttachmentRes, PreviewFileType } from "@/zustand/types/attachmentT";
import { defaultParams } from "@/zustand/types/apiT";
import { useGetMyAttachments } from "@/zustand/hooks/useSetting";
import DetailSkeleton from "./DetailSkeleton";
import DetailNotFound from "./DetailNotFound";
import { DetailHeader } from "./DetailHeader";
import LeadResDetail from "@/components/detail/LeadResDetail";
import InvoiceResDetail from "@/components/detail/InvoiceResDetail";
import ItemResDetail from "@/components/detail/ItemResDetail";
import { QuoteStats } from "@/components/quotes/QuoteStats";
import { VisitResDetail } from "@/components/detail/VisitResDetail";

const InvoiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [modal, setModal] = useState({ email: false });

  const getInvoiceZ = useGetInvoice(id || "");
  const getMyAttachmentsZ = useGetMyAttachments({ ...defaultParams, type: "invoice" });

  const invoice = getInvoiceZ.data?.result as InvoiceRes | undefined;

  const [previewFile, setPreviewFile] = useState<PreviewFileType | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const openPreview = (file: AttachmentRes) => {
    const p = handlePreviewFile(file);
    setPreviewFile(p);
    setIsPreviewOpen(true);
  };

  const handleEdit = () => {
    navigate(`/invoices/edit/${id}`);
  };

  const handleSendEmailModal = () => {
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

  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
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
              {invoice.status === invoiceStatusMap.concept.value && (
                <Button variant="outline" onClick={handleEdit}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Bewerken
                </Button>
              )}
              {(invoice.status === invoiceStatusMap.concept.value ||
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
          <Card>
            <CardHeader>
              <CardTitle>Factuur bijlagen</CardTitle>
              <CardDescription>
                Upload hier bestanden die relevant zijn voor de factuur, zoals contracten of aanvullende documenten.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {getMyAttachmentsZ.isSuccess && getMyAttachmentsZ.data.result.data.length > 0 && (
                <ul className="space-y-2">
                  {getMyAttachmentsZ.data.result.data.map((file, key) => (
                    <li key={key}>
                      <ListUrlItem
                        name={file.name}
                        onPreview={() => openPreview(file)}
                        isTemplate={false}
                      />
                    </li>
                  ))}
                </ul>
              )}

              {invoice.attachments?.length ? (
                <ul className="space-y-2">
                  {invoice.attachments.map((file, key) => (
                    <li key={key}>
                      <ListUrlItem
                        name={file.name}
                        onPreview={() => openPreview(file)}
                        isTemplate={false}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Geen bijlagen</p>
              )}
            </CardContent>
          </Card>
          <VisitResDetail id="" />
        </div>
      </div>

      {/* Attachment preview */}
      <FileViewer
        documents={previewFile ? [previewFile] : []}
        open={isPreviewOpen}
        onOpen={setIsPreviewOpen}
      />

      {/* Send email */}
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