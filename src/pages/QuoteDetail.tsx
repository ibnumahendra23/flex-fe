import { useParams, useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Share } from "lucide-react";
import { useGetQuotation } from "@/zustand/hooks/useQuotation";
import QuoteStatusBadge from "@/components/leads/badges/QuoteStatusBadge";
import { formatEuro } from "@/utils/format";
import { Skeleton } from "@/components/ui/skeleton";

const QuoteDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const getQuoteZ = useGetQuotation(id || "");
  const quote = getQuoteZ.data?.result;

  const handleEdit = () => {
    navigate(`/quotes/edit/${id}`);
  };

  if (getQuoteZ.isPending) {
    return (
      <Layout>
        <div className="container py-6 space-y-4">
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-64 w-full rounded-md" />
          <Skeleton className="h-64 w-full rounded-md" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="px-6 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Offerte {quote?.quote_number}
              </h1>
              <p className="text-muted-foreground">
                Gemaakt op {quote?.created_at?.split("T")[0]}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Bewerken
            </Button>
            <Button>
              <Share className="mr-2 h-4 w-4" />
              Delen
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Linker kolom */}
          <div className="md:col-span-2 space-y-6">
            {/* Details */}
            <div className="border rounded-md p-4 space-y-4 bg-white shadow-sm">
              <h2 className="text-lg font-semibold">Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  {quote?.status && <QuoteStatusBadge status={quote.status} />}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Startdatum</p>
                  <p className="font-medium">{quote?.planned_start_date}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Omschrijving</p>
                  <p>{quote?.description}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Notities</p>
                  <p>{quote?.notes}</p>
                </div>
              </div>
            </div>

            {/* Adres */}
            <div className="border rounded-md p-4 bg-white shadow-sm">
              <h2 className="text-lg font-semibold mb-2">Adres</h2>
              <p>
                {quote?.address?.street} {quote?.address?.house_number}
                {quote?.address?.house_number_addition && ` ${quote.address.house_number_addition}`}
              </p>
              <p>
                {typeof quote?.address?.postal_code === "string" ? quote?.address?.postal_code : ""}, {quote?.address?.city},{" "}
                {quote?.address?.province}
              </p>
            </div>

            {/* Items */}
            <div className="border rounded-md p-4 bg-white shadow-sm space-y-3">
              <h2 className="text-lg font-semibold">Items</h2>
              {quote?.items.map((item) => (
                <div key={item.id} className="border-t pt-2">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                  <p>
                    {item.quantity} {item.unit} × {formatEuro(item.unit_price)} ={" "}
                    {formatEuro(item.total)}
                  </p>
                </div>
              ))}
            </div>

            {/* Bijlagen */}
            <div className="border rounded-md p-4 bg-white shadow-sm">
              <h2 className="text-lg font-semibold mb-2">Bijlagen</h2>
              {quote?.attachments.map((file) => file instanceof File ? (
                <div key={file.name} className="mb-2">
                  <a href={URL.createObjectURL(file)} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {file.name}
                  </a>
                </div>
              ) : (
                <div key={file.id} className="mb-2">
                  <a href={file.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {file.name}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Rechter kolom */}
          <div className="space-y-6">
            {/* Klantgegevens */}
            <Card>
              <CardHeader>
                <CardTitle>Klantgegevens</CardTitle>
              </CardHeader>
              {quote?.leads.map((lead) => (
                <CardContent key={lead.id} className="space-y-4 border-b">
                  <div>
                    <p className="text-sm text-muted-foreground">Naam</p>
                    <p className="font-medium">{lead.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">E-mail</p>
                    <p className="font-medium">{lead.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Telefoon</p>
                    <p className="font-medium">{lead.phone}</p>
                  </div>
                </CardContent>
              ))}
            </Card>

            {/* Financieel */}
            <Card>
              <CardHeader>
                <CardTitle>Financieel Overzicht</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotaal</span>
                  <span>{formatEuro(quote?.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Korting</span>
                  <span>
                    {quote?.discount_amount}
                    {quote?.discount_type === "percentage" ? "%" : ""}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>BTW</span>
                  <span>{formatEuro(quote?.vat_amount)}</span>
                </div>
                <div className="flex justify-between font-bold text-base">
                  <span>Totaal</span>
                  <span>{formatEuro(quote?.total_amount)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default QuoteDetail;