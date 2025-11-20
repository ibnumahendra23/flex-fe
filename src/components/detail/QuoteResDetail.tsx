import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatIsoToDate } from "@/utils/format";
import { QuotationRes, quotationStatusMap } from "@/zustand/types/quotationT";
import QuoteStatusBadge from "../leads/badges/QuoteStatusBadge";

interface QuoteResDetailProps {
    quote: QuotationRes;
}

export default function QuoteResDetail({ quote }: QuoteResDetailProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Offerte details</CardTitle>
                <CardDescription>Vul de details van de offerte in</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-12 gap-4 text-[14px]">
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Status</p>
                    {quote.status && <QuoteStatusBadge status={quote.status} />}
                </div>
                {quote.status === quotationStatusMap.rejected.value && (
                    <div className="col-span-12 sm:col-span-6">
                        <p className="text-muted-foreground text-red-500">Reden afwijzing</p>
                        <p className="font-medium whitespace-pre-wrap">{quote.reject_reason || "-"}</p>
                    </div>
                )}
                <div className="grid grid-cols-12 col-span-12 gap-4">
                    <div className="col-span-12 sm:col-span-6">
                        <p className="text-muted-foreground">Geplande startdatum</p>
                        <p className="font-medium">{formatIsoToDate(quote.planned_start_date) ?? "-"}</p>
                    </div>
                    <div className="col-span-12 sm:col-span-6">
                        <p className="text-muted-foreground">Vervaldatum</p>
                        <p className="font-medium">{formatIsoToDate(quote.expiration_date) ?? "-"}</p>
                    </div>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Omschrijving</p>
                    <p className="font-medium whitespace-pre-wrap">{quote.description || "-"}</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Notities</p>
                    <p className="font-medium whitespace-pre-wrap">{quote.notes || "-"}</p>
                </div>
            </CardContent>
        </Card>
    )
}
