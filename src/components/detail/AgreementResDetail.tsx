import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { WorkAgreementPaymentRes, WorkAgreementsExclusionsRes } from "@/zustand/types/workAgreementT";

interface AgreementResDetailProps {
    general_term_conditions: string;
}

export default function AgreementResDetail({ general_term_conditions }: AgreementResDetailProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Algemene Voorwaarden</CardTitle>
                <CardDescription>
                    Hier vindt u de algemene voorwaarden die van toepassing zijn op deze werkovereenkomst.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-12 gap-4">
                <div className="col-span-12">
                    <p>{general_term_conditions}</p>
                </div>
            </CardContent>
        </Card>
    )
}