import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatIsoToDate } from "@/utils/format";
import { InvoiceRes } from "@/zustand/types/invoiceT";
import InvoiceStatusBadge from "../leads/badges/InvoiceStatusBadge";

interface InvoiceResDetailProps {
    invoice: InvoiceRes;
}

export default function InvoiceResDetail({ invoice }: InvoiceResDetailProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Factuur details</CardTitle>
                <CardDescription>Vul de details van de factuur in</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-12 gap-4 text-[14px]">
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Status</p>
                    {invoice.status && <InvoiceStatusBadge status={invoice.status} />}
                </div>
                <div></div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Factuurdatum</p>
                    <p className="font-medium">{formatIsoToDate(invoice.payment_date) ?? "-"}</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Vervaldatum</p>
                    <p className="font-medium">{formatIsoToDate(invoice.expiration_date) ?? "-"}</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Omschrijving</p>
                    <p className="font-medium whitespace-pre-wrap">{invoice.description || "-"}</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Notities</p>
                    <p className="font-medium whitespace-pre-wrap">{invoice.notes || "-"}</p>
                </div>
            </CardContent>
        </Card>
    )
}