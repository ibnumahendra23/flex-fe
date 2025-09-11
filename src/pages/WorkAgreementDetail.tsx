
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
import { useGetWorkAgreement } from "@/zustand/hooks/useWorkAgreement";
import { useState } from "react";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { formatIsoToDate } from "@/utils/format";
import { WorkAgreementStatusMap } from "@/zustand/types/workAgreementT";
import { ListUrlItem } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { AttachmentRes, PreviewFileType } from "@/zustand/types/attachmentT";
import { handlePreviewFile } from "@/components/ui/drop-zone-alpha/preview";
import FileViewer from "@/components/ui/file-viewer/FileViewer";
import DetailSkeleton from "./DetailSkeleton";
import DetailNotFound from "./DetailNotFound";
import { DetailHeader } from "./DetailHeader";
import LeadResDetail from "@/components/detail/LeadResDetail";
import WorkAgreementResDetail from "@/components/detail/WorkAgreementResDetail";
import ItemResDetail from "@/components/detail/ItemResDetail";

const WorkAgreementDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const getWorkAgreementZ = useGetWorkAgreement(id || "");
  const agreement = getWorkAgreementZ.data?.result;

  const [modal, setModal] = useState({
    email: false,
  })

  // const {
  //   subtotal,
  //   vatGroups,
  //   totalVat,
  //   discount,
  //   discountRaw,
  //   grand,
  // } = useMemo(() => (agreement ? computeFinancials(agreement) : {
  //   subtotal: 0,
  //   vatGroups: {} as Record<string, { base: number; vat: number }>,
  //   totalVat: 0,
  //   discount: 0,
  //   discountRaw: 0,
  //   grand: 0,
  // }), [agreement]);

  const [previewFile, setPreviewFile] = useState<PreviewFileType | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const openPreview = (file: AttachmentRes) => {
    const p = handlePreviewFile(file);
    setPreviewFile(p);
    setIsPreviewOpen(true);
  };

  const handleEdit = () => {
    navigate(`/workagreements/edit/${id}`);
  };

  const handleSendEmailModal = () => {
    setModal((prev) => ({ ...prev, email: true }));
  };

  const handleRedirectPortal = () => {
    window.open(
      `/portal/${getWorkAgreementZ?.data?.result.leads[0].id}/work-agreements/${id}`,
      "_blank"
    );
  };

  if (getWorkAgreementZ.isPending) return <DetailSkeleton />;
  if (!agreement) return <DetailNotFound title="Werkovereenkomst niet gevonden." />;

  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <DetailHeader
          title={`Werkovereenkomst ${agreement?.agreement_number}`}
          description={`Bewerkt op ${formatIsoToDate(agreement?.created_at)}`}
          redirectBack={'/work-agreements'}
          extraButtons={
            <>
              {agreement.status !== WorkAgreementStatusMap.concept.value && (
                <Button
                  variant="outline"
                  onClick={handleRedirectPortal}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Naar klantportaal
                </Button>
              )}
              {agreement.status === WorkAgreementStatusMap.concept.value && (
                <Button variant="outline" onClick={handleEdit}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Bewerken
                </Button>
              )}
              {(agreement.status === WorkAgreementStatusMap.concept.value || agreement.status === WorkAgreementStatusMap.sent.value) && (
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
        <ItemResDetail
          items={agreement.items}
          summary={{
            subtotal: agreement.subtotal,
            discount_type: agreement.discount_type,
            discount_amount: agreement.discount_amount
          }}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <Card>
            <CardHeader>
              <CardTitle>Offerte bijlagen</CardTitle>
              <CardDescription>
                Upload hier bestanden die relevant zijn voor de offerte, zoals contracten of aanvullende documenten.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {/* {getMyAttachmentsZ.isSuccess && getMyAttachmentsZ.data.result.data.length > 0 && (
                  <ul className="space-y-2">
                    {getMyAttachmentsZ.data.result.data.map((file) => (
                      <li key={file.id}>
                        <ListUrlItem
                          name={file.name}
                          onPreview={() => openPreview(file)}
                          isTemplate={false}
                        />
                      </li>
                    ))}
                  </ul>
                )} */}
              {agreement.attachments?.length ? (
                <ul className="space-y-2">
                  {agreement.attachments.map((file, key) => (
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

          {agreement?.exclusions && agreement.exclusions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Uitsluitingen</CardTitle>
                <CardDescription>
                  Hier vindt u de uitsluitingen die van toepassing zijn op deze werkovereenkomst.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-5 space-y-1 text-[14px]">
                  {agreement.exclusions.map((exclusion, index) => (
                    <li key={index}>{exclusion.description}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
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
  );
};

export default WorkAgreementDetail;
