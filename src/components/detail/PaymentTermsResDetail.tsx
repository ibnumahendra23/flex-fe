import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatEuro } from "@/utils/format";
import { formatVatLabel } from "@/utils/productItemsUtils";
import {
    WorkAgreementPaymentRes,
    WorkAgreementPaymentMethodMap,
    WorkAgreementDueTypeMap,
} from "@/zustand/types/workAgreementT";

interface PaymentTermsResDetailProps {
    payment: WorkAgreementPaymentRes;
}
// export type WorkAgreementPaymentMethod = "bank_transfer" | "cash" | "bank_cash";

// export type WorkAgreementPaymentRes = {
//     payment_method: WorkAgreementPaymentMethod;
//     total_cash: number;
//     terms: WorkAgreementPaymentTermRes[];
// };

// export type WorkAgreementPaymentTermReq = {
//     description: string;
//     percentage: number;
//     status: WorkAgreementDueType;
//     total_price: number;
// };

// export type WorkAgreementPaymentTermRes = WorkAgreementPaymentTermReq & {
//     id: string;
//     created_at: string;
//     updated_at: string;
// };

// export type WorkAgreementDueType =
//     | "by_order"
//     | "at_the_start"
//     | "during_work"
//     | "upon_delivery"


export default function PaymentTermsResDetail({ payment }: PaymentTermsResDetailProps) {
    const methodLabel = WorkAgreementPaymentMethodMap[payment.payment_method]?.label || payment.payment_method;
    const totalPercentage = payment.terms?.reduce((acc, t) => acc + (Number(t.percentage) || 0), 0) || 0;
    const totalAmount = payment.terms?.reduce((acc, t) => acc + (Number(t.total_price) || 0), 0) || 0;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Betaalvoorwaarden</CardTitle>
                <CardDescription>
                    Overzicht betaalvoorwaarden werkovereenkomst.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-12 gap-4 text-[14px]">
                    <div className="col-span-12 sm:col-span-4">
                        <p className="text-muted-foreground">Betaalmethode</p>
                        <p className="font-medium">{methodLabel}</p>
                    </div>
                    <div className="col-span-6 sm:col-span-4">
                        <p className="text-muted-foreground">Contant totaal</p>
                        <p className="font-medium">{formatEuro(payment.total_cash)}</p>
                    </div>
                    <div className="col-span-6 sm:col-span-4">
                        <p className="text-muted-foreground">Aantal termijnen</p>
                        <p className="font-medium">{payment.terms?.length || 0}</p>
                    </div>
                </div>

                <div className="mt-4 w-full overflow-x-auto rounded-md border">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-50 text-gray-600">
                            <tr>
                                <th className="px-3 py-2 text-left">Omschrijving</th>
                                <th className="px-3 py-2 w-40 text-left">Vervaldatum</th>
                                <th className="px-3 py-2 w-28 text-right">Percentage</th>
                                <th className="px-3 py-2 w-32 text-right">Bedrag</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payment.terms && payment.terms.length > 0 ? (
                                payment.terms.map((term) => (
                                    <tr key={term.id} className="border-t">
                                        <td className="px-3 py-2">
                                            <div className="flex flex-col">
                                                <span className="font-medium truncate">{term.description}</span>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2">
                                            <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                                                {WorkAgreementDueTypeMap[term.status]?.label || term.status}
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 text-right">{formatVatLabel(String(term.percentage))}</td>
                                        <td className="px-3 py-2 text-right">{formatEuro(term.total_price)}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                                        Geen betaaltermijnen
                                    </td>
                                </tr>
                            )}
                        </tbody>
                        {payment.terms && payment.terms.length > 0 && (
                            <tfoot>
                                <tr className="border-t bg-gray-50">
                                    <td className="px-3 py-2 font-medium text-right" colSpan={2}>Totaal</td>
                                    <td className="px-3 py-2 text-right font-medium">{formatVatLabel(String(totalPercentage))}</td>
                                    <td className="px-3 py-2 text-right font-medium">{formatEuro(totalAmount)}</td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            </CardContent>
        </Card>
    )
}
