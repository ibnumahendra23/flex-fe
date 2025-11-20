import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { formatIsoToDate } from "@/utils/format";
import { WorkAgreementRes, WorkAgreementStatusMap } from "@/zustand/types/workAgreementT";
import WorkAgreementStatusBadge from "../workagreements/WorkAgreementStatusBadge";
import { Link } from "react-router-dom";

interface WorkAgreementResDetailProps {
    workAgreement: WorkAgreementRes;
}

export default function WorkAgreementResDetail({ workAgreement }: WorkAgreementResDetailProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Werkovereenkomst details</CardTitle>
                <CardDescription>Vul de details van de werkovereenkomst in</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-12 gap-4 text-[14px]">
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Status</p>
                    {workAgreement.status && <WorkAgreementStatusBadge status={workAgreement.status} />}
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Werkovereenkomst nummer</p>
                    {workAgreement.quotes[0] ? (
                        <Link
                            to={`/quotes/${workAgreement.quotes[0].id}`}
                            className="font-medium link-primary">{workAgreement.quotes[0].quote_number || "-"}</Link>
                    ) : (
                        <p className="font-medium">-</p>
                    )}
                </div>

                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Geplande startdatum</p>
                    <p className="font-medium">{formatIsoToDate(workAgreement.start_date) ?? "-"}</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Geplande startdatum</p>
                    <p className="font-medium">{workAgreement.warranty ?? "0"} jaar</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Omschrijving</p>
                    <p className="font-medium whitespace-pre-wrap">{workAgreement.description || "-"}</p>
                </div>
                <div className="col-span-12 sm:col-span-6">
                    <p className="text-muted-foreground">Omschrijving werk</p>
                    <p className="font-medium whitespace-pre-wrap">{workAgreement.description_work || "-"}</p>
                </div>
                {workAgreement.status === WorkAgreementStatusMap.rejected.value && (
                    <div className="col-span-12">
                        <p className="text-muted-foreground">Reden afwijzing</p>
                        <p className="font-medium whitespace-pre-wrap">{workAgreement.reject_reason || "-"}</p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
