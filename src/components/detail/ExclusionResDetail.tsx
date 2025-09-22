import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { WorkAgreementsExclusionsRes } from "@/zustand/types/workAgreementT";

interface ExclusionResDetailProps {
    exclusions: WorkAgreementsExclusionsRes[];
}

export default function ExclusionResDetail({ exclusions }: ExclusionResDetailProps) {

    return (
        <Card>
            <CardHeader>
                <CardTitle>Uitsluitingen</CardTitle>
                <CardDescription>
                    Hier vindt u de uitsluitingen die van toepassing zijn op deze werkovereenkomst.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {exclusions && exclusions.length > 0 ? (
                    <ul className="list-disc pl-5 space-y-1 text-[14px]">
                        {exclusions.map((exclusion, index) => (
                            <li key={index}>{exclusion.description}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Er zijn geen uitsluitingen van toepassing op deze werkovereenkomst.
                    </p>
                )}
            </CardContent>
        </Card>
    )
}