import { useMemo, useState } from "react";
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
import { useGetInvoice } from "@/zustand/hooks/useInvoice";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { Skeleton } from "@/components/ui/skeleton";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { InvoiceRes, invoiceStatusMap } from "@/zustand/types/invoiceT";
import { cn } from "@/utils/format";
import { ListUrlItem } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import FileViewer from "@/components/ui/file-viewer/FileViewer";
import { handlePreviewFile } from "@/components/ui/drop-zone-alpha/preview";
import { AttachmentRes, PreviewFileType } from "@/zustand/types/attachmentT";
import { defaultParams } from "@/zustand/types/apiT";
import { useGetMyAttachments } from "@/zustand/hooks/useSetting";

// Reuse the same item utils if invoice items share the same shape
import { computeFinancials, formatVatLabel, toNum } from "@/utils/productItemsUtils";
import InvoiceStatusBadge from "@/components/leads/badges/InvoiceStatusBadge";

const InvoiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [modal, setModal] = useState({ email: false });

  // Fetch invoice
  const getInvoiceZ = useGetInvoice(id || "");
  // Company-wide templates/attachments for invoices
  const getMyAttachmentsZ = useGetMyAttachments({ ...defaultParams, type: "invoice" });

  const invoice = getInvoiceZ.data?.result as InvoiceRes | undefined;

  const {
    subtotal,
    vatGroups,
    totalVat,
    discount,
    discountRaw,
    grand,
  } = useMemo(
    () =>
      invoice
        ? computeFinancials(invoice)
        : {
          subtotal: 0,
          vatGroups: {} as Record<string, { base: number; vat: number }>,
          totalVat: 0,
          discount: 0,
          discountRaw: 0,
          grand: 0,
        },
    [invoice]
  );

  // Preview state for attachments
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

  if (getInvoiceZ.isLoading) {
    return (
      <Layout>
        <div className="px-6 py-6 space-y-4">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-64 w-full rounded-md" />
          <Skeleton className="h-64 w-full rounded-md" />
        </div>
      </Layout>
    );
  }

  if (!invoice) {
    return (
      <Layout>
        <div className="px-6 py-10">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <p className="mt-6 text-muted-foreground">Factuur niet gevonden.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Factuur bewerken - {invoice.invoice_number}
              </h1>
              <p className="text-sm text-muted-foreground">
                Bewerkt op {invoice.created_at && formatIsoToDate(invoice.created_at)}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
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
          </div>
        </div>

        {/* Top: 2 cards (Customer + Invoice details) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Customer */}
          <Card>
            <CardHeader>
              <CardTitle>Klant</CardTitle>
              <CardDescription>Selecteer meerdere klanten</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Leads list */}
              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Klant</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {invoice.leads?.map((l) => (
                    <span
                      key={l.id}
                      className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200"
                    >
                      {l.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Address snapshot */}
              <div>
                <p className="text-sm text-muted-foreground">Post Code</p>
                <p className="font-medium">
                  {typeof invoice.address?.postal_code === "string"
                    ? invoice.address?.postal_code
                    : ""}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Huisnummer</p>
                <p className="font-medium">{invoice.address?.house_number}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Toevoeging (optioneel)</p>
                <p className="font-medium">{invoice.address?.house_number_addition ?? "-"}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Straat</p>
                <p className="font-medium">{invoice.address?.street}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Plaats</p>
                <p className="font-medium">{invoice.address?.city}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Provincie</p>
                <p className="font-medium">{invoice.address?.province}</p>
              </div>
            </CardContent>
          </Card>

          {/* Invoice details */}
          <Card>
            <CardHeader>
              <CardTitle>Factuur details</CardTitle>
              <CardDescription>Vul de details van de factuur in</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Factuurdatum</p>
                <p className="font-medium">
                  {invoice.payment_date ? formatIsoToDate(invoice.payment_date) : "-"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Vervaldatum</p>
                <p className="font-medium">
                  {invoice.expiration_date ? formatIsoToDate(invoice.expiration_date) : "-"}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                {invoice.status && <InvoiceStatusBadge status={invoice.status} />}
              </div>
              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Omschrijving</p>
                <p className="font-medium whitespace-pre-wrap">
                  {invoice.description || "-"}
                </p>
              </div>
              {invoice.notes && (
                <div className="sm:col-span-2">
                  <p className="text-sm text-muted-foreground">Notities</p>
                  <p className="font-medium whitespace-pre-wrap">{invoice.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Items table */}
        <div className="grid grid-cols-1">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Factuurregels</CardTitle>
              <CardDescription>Overzicht van producten en diensten</CardDescription>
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
                    {invoice.items?.map((item) => {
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
                                  Gelinkt product:{" "}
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
                    {(!invoice.items || invoice.items.length === 0) && (
                      <tr>
                        <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                          Geen items
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Totals box (right-aligned, not too wide) */}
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
                  <div
                    className={cn(
                      "grid grid-cols-2 justify-items-end text-sm",
                      "text-red-600 font-medium"
                    )}
                  >
                    <span>
                      Korting{" "}
                      {invoice.discount_type === "percentage" || invoice.discount_type === "percent"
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
        </div>

        {/* Attachments + Customer card (same look as your DropZoneAlpha list) */}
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

          <Card>
            <CardHeader>
              <CardTitle>Klantgegevens</CardTitle>
              <CardDescription>Contactinformatie van de klant</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {invoice.leads?.map((lead) => (
                <div key={lead.id} className="border-b last:border-b-0 pb-3 last:pb-0">
                  <div>
                    <p className="text-xs text-muted-foreground">Naam</p>
                    <p className="font-medium">{lead.name}</p>
                  </div>
                  <div className="mt-2">
                    <p className="text-xs text-muted-foreground">E-mail</p>
                    <p className="font-medium">{lead.email}</p>
                  </div>
                  <div className="mt-2">
                    <p className="text-xs text-muted-foreground">Telefoon</p>
                    <p className="font-medium">{lead.phone}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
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