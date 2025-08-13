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
import { useGetQuotation } from "@/zustand/hooks/useQuotation";
import QuoteStatusBadge from "@/components/leads/badges/QuoteStatusBadge";
import { formatEuro } from "@/utils/format";
import { Skeleton } from "@/components/ui/skeleton";
import { emailSendTypeMap } from "@/zustand/types/emailT";
import { SendEmailDialog } from "@/components/dashboard/SendEmailDialog";
import { QuotationItemRes, QuotationRes, quotationStatusMap } from "@/zustand/types/quotationT";
import { QuoteStats } from "@/components/quotes/QuoteStats";
import { cn } from "@/utils/format";
import { ListUrlItem } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import FileViewer from "@/components/ui/file-viewer/FileViewer";
import { handlePreviewFile } from "@/components/ui/drop-zone-alpha/preview";
import { AttachmentRes, PreviewFileType } from "@/zustand/types/attachmentT";
import { defaultParams } from "@/zustand/types/apiT";
import { useGetMyAttachments } from "@/zustand/hooks/useSetting";


/** ===== Helpers ===== */

// Safe number parse
const toNum = (val?: string | number | null): number =>
  typeof val === "number" ? val : val ? parseFloat(val) : 0;

// Compute VAT grouped per rate from items (assumes line totals are excl. VAT)
function computeVatGroups(items: QuotationItemRes[]): Record<string, { base: number; vat: number }> {
  const groups: Record<string, { base: number; vat: number }> = {};
  for (const it of items) {
    const base = toNum(it.total);
    const rateStr = (it.vat_amount ?? "0").trim(); // backend provides rate as "21.00"
    const key = rateStr; // keep as "21.00" for label, you can format later
    const rate = toNum(rateStr);

    if (!groups[key]) groups[key] = { base: 0, vat: 0 };
    groups[key].base += base;
    groups[key].vat += base * (rate / 100);
  }
  return groups;
}

function formatVatLabel(rateKey: string): string {
  // "21.00" -> "21 %"
  const n = toNum(rateKey);
  return `${n % 1 === 0 ? n.toFixed(0) : n}%`;
}

// Compute derived financials from items + discount
function computeFinancials(quote: QuotationRes) {
  const items = quote.items ?? [];

  // Subtotal excl. VAT from items (fallback to backend subtotal if empty)
  const subtotalItems = items.reduce((acc, it) => acc + toNum(it.total), 0);
  const subtotal = items.length > 0 ? subtotalItems : toNum(quote.subtotal);

  const vatGroups = computeVatGroups(items);
  const totalVat = Object.values(vatGroups).reduce((acc, g) => acc + g.vat, 0);

  const discountRaw = toNum(quote.discount_amount);
  const discount =
    (quote.discount_type === "percentage" || quote.discount_type === "percent")
      ? subtotal * (discountRaw / 100)
      : discountRaw;

  const grand = subtotal + totalVat - discount;

  return {
    subtotal,
    vatGroups,
    totalVat,
    discount,
    discountRaw,
    grand,
  };
}

/** ===== Main Component ===== */

const QuoteDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [modal, setModal] = useState({ email: false });

  const getQuoteZ = useGetQuotation(id || "");
  const getMyAttachmentsZ = useGetMyAttachments({ ...defaultParams, type: "quotation" });
  const quote = getQuoteZ.data?.result as QuotationRes | undefined;

  const {
    subtotal,
    vatGroups,
    totalVat,
    discount,
    discountRaw,
    grand,
  } = useMemo(() => (quote ? computeFinancials(quote) : {
    subtotal: 0,
    vatGroups: {} as Record<string, { base: number; vat: number }>,
    totalVat: 0,
    discount: 0,
    discountRaw: 0,
    grand: 0,
  }), [quote]);

  const [previewFile, setPreviewFile] = useState<PreviewFileType | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [confirm, setConfirm] = useState<{ open: boolean; id?: string | null }>({ open: false, id: null });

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

  if (getQuoteZ.isPending) {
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

  if (!quote) {
    return (
      <Layout>
        <div className="px-6 py-10">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <p className="mt-6 text-muted-foreground">Offerte niet gevonden.</p>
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
                Offerte bewerken - {quote.quote_number}
              </h1>
              <p className="text-sm text-muted-foreground">
                Bewerkt op {quote.updated_at?.split("T")[0] ?? quote.created_at?.split("T")[0]}
              </p>
            </div>
          </div>

          {quote.status === quotationStatusMap.concept.value && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                Bewerken
              </Button>
            </div>
          )}
          {quote.status === quotationStatusMap.concept.value || quote.status === quotationStatusMap.sent.value && (
            <Button onClick={handleSendEmailModal}>
              <Share className="mr-2 h-4 w-4" />
              {quote.status === quotationStatusMap.sent.value ? "Opnieuw verzenden" : "Verzenden"}
            </Button>
          )}
        </div>

        {/* Top: 2 cards like edit/create */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Klant */}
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
                  {quote.leads?.map((l) => (
                    <span
                      key={l.id}
                      className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200"
                    >
                      {l.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Address fields snapshot */}
              <div>
                <p className="text-sm text-muted-foreground">Post Code</p>
                <p className="font-medium">
                  {typeof quote.address?.postal_code === "string" ? quote.address?.postal_code : ""}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Huisnummer</p>
                <p className="font-medium">{quote.address?.house_number}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Toevoeging (optioneel)</p>
                <p className="font-medium">{quote.address?.house_number_addition ?? "-"}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Straat</p>
                <p className="font-medium">{quote.address?.street}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Plaats</p>
                <p className="font-medium">{quote.address?.city}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Provincie</p>
                <p className="font-medium">{quote.address?.province}</p>
              </div>
            </CardContent>
          </Card>

          {/* Offerte details */}
          <Card>
            <CardHeader>
              <CardTitle>Offerte details</CardTitle>
              <CardDescription>Vul de details van de offerte in</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Geplande startdatum</p>
                <p className="font-medium">{quote.planned_start_date ?? "-"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                {quote.status && <QuoteStatusBadge status={quote.status} />}
              </div>
              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Omschrijving</p>
                <p className="font-medium whitespace-pre-wrap">{quote.description || "-"}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-sm text-muted-foreground">Notities</p>
                <p className="font-medium whitespace-pre-wrap">{quote.notes || "-"}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabel items (2/3) */}
        <div className="grid grid-cols-1">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Offerteregels</CardTitle>
              <CardDescription>Voeg producten en diensten toe aan de offerte</CardDescription>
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
                    {quote.items?.map((item) => {
                      const qty = item.quantity;
                      const unitPrice = toNum(item.unit_price);
                      const lineTotal = toNum(item.total);
                      const rateLabel = formatVatLabel(item.vat_amount ?? "0");

                      return (
                        <tr key={item.id} className="border-t">
                          <td className="px-3 py-2">{qty}</td>
                          <td className="px-3 py-2">{item.unit}</td>
                          <td className="px-3 py-2">
                            <div className="flex flex-col">
                              <span className="font-medium">{item.title}</span>
                              {item.product_id && item.product_title && (
                                <span className="text-xs text-blue-600">
                                  Linked Product:&nbsp;
                                  <Link
                                    to={`/products/${item.product_id}`}
                                    className="underline hover:text-blue-700"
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
                    {(!quote.items || quote.items.length === 0) && (
                      <tr>
                        <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                          Geen items
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex flex-col justify-end">
                <div className="flex justify-between text-sm">
                  <span>Subtotal (excl. BTW)</span>
                  <span>{formatEuro(subtotal)}</span>
                </div>

                {/* VAT grouped by rate */}
                {Object.entries(vatGroups).map(([rateKey, g]) => (
                  <div key={rateKey} className="flex justify-between text-sm">
                    <span>BTW {formatVatLabel(rateKey)}</span>
                    <span>{formatEuro(g.vat)}</span>
                  </div>
                ))}

                {/* Total incl. VAT */}
                <div className="flex justify-between text-sm">
                  <span>Totaal incl. BTW</span>
                  <span>{formatEuro(subtotal + totalVat)}</span>
                </div>

                {/* Discount */}
                {discount > 0 && (
                  <div className={cn("flex justify-between text-sm", "text-red-600 font-medium")}>
                    <span>
                      Korting{" "}
                      {quote.discount_type === "percentage" || quote.discount_type === "percent"
                        ? `(${discountRaw}%)`
                        : ""}
                    </span>
                    <span>- {formatEuro(discount)}</span>
                  </div>
                )}

                {/* Grand total */}
                <div className="flex justify-between font-bold text-base pt-2">
                  <span>Grand Total</span>
                  <span>{formatEuro(grand)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Items table + Summary (like edit page) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
              )}
              {quote.attachments?.length ? (
                <ul className="space-y-2">
                  {quote.attachments.map((file) => (
                    <li key={file.id}>
                      <ListUrlItem
                        name={file.name}
                        // klik nama file → preview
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

          {/* Preview modal */}
          <FileViewer
            documents={previewFile ? [previewFile] : []}
            open={isPreviewOpen}
            onOpen={setIsPreviewOpen}
          />


          {/* Summary (1/3) */}
          <Card>
            <CardHeader>
              <CardTitle>Klantgegevens</CardTitle>
              <CardDescription>Contactinformatie van de klant</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {quote.leads?.map((lead) => (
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

        {/* Insights / stats area */}
        <QuoteStats quoteId={id || ""} />
      </div>

      <SendEmailDialog
        open={modal.email}
        onOpenChange={(open) => setModal({ ...modal, email: open })}
        type={emailSendTypeMap.quotes.value}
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