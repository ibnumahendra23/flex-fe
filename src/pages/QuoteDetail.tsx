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
import { useGetQuotation } from "@/zustand/hooks/useQuotation";
import { formatIsoToDate } from "@/utils/format";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { QuotationRes, quotationStatusMap } from "@/zustand/types/quotationT";
import { QuoteStats } from "@/components/quotes/QuoteStats";
import FileViewer from "@/components/ui/file-viewer/FileViewer";
import { handlePreviewFile } from "@/components/ui/drop-zone-alpha/preview";
import { AttachmentRes, PreviewFileType } from "@/zustand/types/attachmentT";
import { defaultParams } from "@/zustand/types/apiT";
import { useGetMyAttachments } from "@/zustand/hooks/useSetting";
import LeadResDetail from "@/components/detail/LeadResDetail";
import QuoteResDetail from "@/components/detail/QuoteResDetail";
import ItemResDetail from "@/components/detail/ItemResDetail";
import { ListUrlItem } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import DetailSkeleton from "./DetailSkeleton";
import DetailNotFound from "./DetailNotFound";
import { DetailHeader } from "./DetailHeader";
import { VisitResDetail } from "@/components/detail/VisitResDetail";

const QuoteDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [modal, setModal] = useState({ email: false });

  const getQuoteZ = useGetQuotation(id || "");
  const getMyAttachmentsZ = useGetMyAttachments({ ...defaultParams, type: "quotation" });
  const quote = getQuoteZ.data?.result as QuotationRes | undefined;

  const [previewFile, setPreviewFile] = useState<PreviewFileType | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const openPreview = (file: AttachmentRes) => {
    const p = handlePreviewFile(file);
    setPreviewFile(p);
    setIsPreviewOpen(true);
  };

  const handleEdit = () => {
    navigate(`/quotes/edit/${id}`);
  };

  const handleSendEmailModal = () => {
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

  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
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
              {(quote.status === quotationStatusMap.concept.value || quote.status === quotationStatusMap.revised.value) && (
                <Button variant="outline" onClick={handleEdit}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Bewerken
                </Button>
              )}
              {(quote.status === quotationStatusMap.concept.value || quote.status === quotationStatusMap.sent.value || quote.status === quotationStatusMap.revised.value) && (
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
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Offerte bijlagen</CardTitle>
              <CardDescription>
                Upload hier bestanden die relevant zijn voor de offerte, zoals contracten of aanvullende documenten.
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
              {quote.attachments?.length ? (
                <ul className="space-y-2">
                  {quote.attachments.map((file) => (
                    <li key={file.id}>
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

      <FileViewer
        documents={previewFile ? [previewFile] : []}
        open={isPreviewOpen}
        onOpen={setIsPreviewOpen}
      />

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
  );
};

export default QuoteDetail;