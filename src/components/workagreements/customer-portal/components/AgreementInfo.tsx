
import React from "react";
import { Card } from "@/components/ui/card";
import { WorkAgreementRes } from "@/zustand/types/workAgreementT";
import { formatIsoToDate } from "@/utils/format";

interface AgreementInfoProps {
  workAgreement: WorkAgreementRes;
}

export const AgreementInfo: React.FC<AgreementInfoProps> = ({
  workAgreement,
}) => {
  return (
    <Card className="p-4">
      <div className="grid grid-cols-12 gap-4 text-[14px]">
        {/* <div className="col-span-12 sm:col-span-6">
          <p className="text-muted-foreground">Offerte nummer</p>
          {workAgreement.quotes[0] ? (
            <span
              className="font-medium">{workAgreement.quotes[0].quote_number || "-"}</span>
          ) : (
            <p className="font-medium">-</p>
          )}
        </div> */}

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
      </div>
    </Card>
  );
};
