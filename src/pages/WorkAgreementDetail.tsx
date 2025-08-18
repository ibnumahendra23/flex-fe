
import { useParams, useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Share } from "lucide-react";
import { useGetWorkAgreement } from "@/zustand/hooks/useWorkAgreement";
import WorkAgreementStatusBadge from "@/components/workagreements/WorkAgreementStatusBadge";
import { useMemo, useState } from "react";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { cn, formatEuro, formatIsoToDate } from "@/utils/format";
import { WorkAgreementDueTypeMap, WorkAgreementPaymentMethodMap, WorkAgreementStatusMap } from "@/zustand/types/workAgreementT";
import NotFound from "./NotFound";
import { ListUrlItem } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { AttachmentRes, PreviewFileType } from "@/zustand/types/attachmentT";
import { handlePreviewFile } from "@/components/ui/drop-zone-alpha/preview";
import FileViewer from "@/components/ui/file-viewer/FileViewer";
import { computeFinancials, formatVatLabel, toNum } from "@/utils/productItemsUtils";

const WorkAgreementDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const getWorkAgreementZ = useGetWorkAgreement(id || "");
  const agreement = getWorkAgreementZ.data?.result;

  const [modal, setModal] = useState({
    email: false,
  })

  const {
    subtotal,
    vatGroups,
    totalVat,
    discount,
    discountRaw,
    grand,
  } = useMemo(() => (agreement ? computeFinancials(agreement) : {
    subtotal: 0,
    vatGroups: {} as Record<string, { base: number; vat: number }>,
    totalVat: 0,
    discount: 0,
    discountRaw: 0,
    grand: 0,
  }), [agreement]);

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


  if (getWorkAgreementZ.isPending) {
    return (
      <Layout>
        <div className="container py-6">
          <p>Laden...</p>
        </div>
      </Layout>
    );
  }

  if (!agreement) {
    return (
      <NotFound />
    )
  }

  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Werkovereenkomst {agreement?.id}
              </h1>
              <p className="text-muted-foreground">
                Gemaakt op {formatIsoToDate(agreement?.created_at)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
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
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
                <CardDescription>
                  Hier vindt u de details van deze werkovereenkomst.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <p>
                      {agreement?.status && (
                        <WorkAgreementStatusBadge
                          status={agreement.status}
                        />
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Bedrag</p>
                    <p className="font-medium">{agreement?.total_amount}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Startdatum</p>
                    <p className="font-medium">
                      {formatIsoToDate(agreement?.start_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Offerte</p>
                    <p className="font-medium">
                      {agreement?.quotes && agreement.quotes.length > 0
                        ? agreement.quotes.map((q) => q.id).join(", ")
                        : "Geen offertes"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Omschrijving</p>
                  <p className="mt-1">{agreement?.description}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Aantal Werkzaamheden</CardTitle>
                <CardDescription>
                  Hier vindt u een overzicht van de werkzaamheden die in deze werkovereenkomst zijn opgenomen.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="w-full overflow-x-auto rounded-md border">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="px-3 py-2 w-16 text-left">Aantal</th>
                        <th className="px-3 py-2 w-24 text-left">Eenheid</th>
                        <th className="px-3 py-2 text-left">Product/Dienst</th>
                        <th className="px-3 py-2 w-32 text-right">Eenheidsprijs</th>
                        <th className="px-3 py-2 w-20 text-right">BTW %</th>
                        <th className="px-3 py-2 w-32 text-right">Regel totaal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agreement.items?.map((item) => {
                        const qty = item.quantity;
                        const unitPrice = toNum(item.unit_price);
                        const lineTotal = toNum(item.total);
                        const rateLabel = formatVatLabel(item.vat_amount ?? "0");

                        return (
                          <tr key={item.id} className="border-t">
                            <td className="px-3 py-2 text-center">{qty}</td>
                            <td className="px-3 py-2">{item.unit}</td>
                            <td className="px-3 py-2">
                              <div className="flex flex-col">
                                <span className="font-medium">{item.title}</span>
                                {item.product_id && item.product_title && (
                                  <span className="text-xs text-blue-600">
                                    Linked Product:{" "}
                                    <Link
                                      to={`/products/${item.product_id}`}
                                      className="hover:text-blue-700"
                                    >
                                      {item.product_title}
                                    </Link>
                                  </span>
                                )}
                                {item.description && (
                                  <span className="text-xs text-muted-foreground">
                                    {item.description}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2 text-right">{formatEuro(unitPrice)}</td>
                            <td className="px-3 py-2 text-right">{rateLabel}</td>
                            <td className="px-3 py-2 text-right">{formatEuro(lineTotal)}</td>
                          </tr>
                        );
                      })}
                      {(!agreement.items || agreement.items.length === 0) && (
                        <tr>
                          <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                            Geen items
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 ml-auto w-full max-w-xs space-y-1">
                  <div className="grid grid-cols-2 justify-items-end text-sm">
                    <span>Subtotal (excl. BTW)</span>
                    <span>{formatEuro(subtotal)}</span>
                  </div>

                  {Object.entries(vatGroups)
                    .sort(([a], [b]) => Number(a) - Number(b))
                    .map(([rateKey, g]) => (
                      <div key={rateKey} className="grid grid-cols-2 justify-items-end text-sm">
                        <span>BTW {formatVatLabel(rateKey)}</span>
                        <span>{formatEuro(g.vat)}</span>
                      </div>
                    ))}

                  <div className="grid grid-cols-2 justify-items-end text-sm">
                    <span>Totaal incl. BTW</span>
                    <span>{formatEuro(subtotal + totalVat)}</span>
                  </div>

                  {discount > 0 && (
                    <div className={cn("grid grid-cols-2 justify-items-end text-sm", "text-red-600 font-medium")}>
                      <span>
                        Korting{" "}
                        {agreement.discount_type === "percentage"
                          ? `(${discountRaw}%)`
                          : ""}
                      </span>
                      <span>- {formatEuro(discount)}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 justify-items-end font-bold text-base pt-2 border-t mt-2">
                    <span>Grand Total</span>
                    <span>{formatEuro(grand)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Werkbeschrijving</CardTitle>
                <CardDescription>
                  Hier vindt u de details van de werkzaamheden die in deze werkovereenkomst zijn opgenomen.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p>{agreement?.description_work}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Betalingsgegevens</CardTitle>
                <CardDescription>
                  Hier vindt u de betalingsgegevens van deze werkovereenkomst.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Betaalmethode</p>
                  <p className="font-medium">
                    {WorkAgreementPaymentMethodMap[agreement.payment.payment_method].label}
                  </p>
                </div>

                {agreement?.payment.terms && agreement?.payment.terms.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Termijnen</p>
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr>
                          <th className="py-1 text-left">Omschrijving</th>
                          <th className="py-1 text-left"></th>
                          <th className="py-1 text-left">Bedrag</th>
                        </tr>
                      </thead>
                      <tbody>
                        {agreement.payment.terms.map((installment, index) => (
                          <tr key={index} className="border-b">
                            <td className="py-1">{installment.description}</td>
                            <td className="py-1 font-medium">{WorkAgreementDueTypeMap[installment.status].label} ({installment.percentage}%)</td>
                            <td className="py-1 font-medium">{formatEuro(installment.total_price)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Klantgegevens</CardTitle>
                <CardDescription>
                  Hier vindt u de gegevens van de klant die deze werkovereenkomst heeft aangevraagd.
                </CardDescription>
              </CardHeader>
              {agreement?.leads.map((lead) => (
                <CardContent key={lead.id} className="space-y-4 border-b">
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground">Naam</p>
                    <p className="font-medium">{lead.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{lead.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Telefoon</p>
                    <p className="font-medium">{lead.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Adres</p>
                    <p className="font-medium">{lead.address.city}</p>
                  </div>
                </CardContent>
              ))}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Garantie</CardTitle>
                <CardDescription>
                  Op alle installatie werkzaamheden geven wij 5 jaar garantie. Op de gebruikte materialen is de fabrieksgarantie van toepassing.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p>{agreement?.warranty}</p>
              </CardContent>
            </Card>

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
                  <ul className="list-disc pl-5 space-y-1">
                    {agreement.exclusions.map((exclusion, index) => (
                      <li key={index}>{exclusion.description}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>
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
