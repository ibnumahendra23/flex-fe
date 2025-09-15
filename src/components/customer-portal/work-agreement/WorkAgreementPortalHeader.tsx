import { FileSignature } from "lucide-react";
import { WorkAgreementRes } from "@/zustand/types/workAgreementT";
import WorkAgreementStatusBadge from "@/components/workagreements/WorkAgreementStatusBadge";

interface WorkAgreementPortalHeaderProps {
  agreement: WorkAgreementRes;
}

export const WorkAgreementPortalHeader = ({ agreement }: WorkAgreementPortalHeaderProps) => {
  return (
    <div className="flex justify-between items-start">
      <div>
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <FileSignature className="h-5 w-5 text-primary" />
          Werkovereenkomst {agreement.agreement_number}
        </h2>
        {agreement.description && (
          <p className="text-muted-foreground mt-1">{agreement.description}</p>
        )}
      </div>
      {agreement.status && <WorkAgreementStatusBadge status={agreement.status} />}
    </div>
  );
};

