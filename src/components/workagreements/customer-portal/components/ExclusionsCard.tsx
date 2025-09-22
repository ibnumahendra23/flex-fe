
import React from "react";
import { Card } from "@/components/ui/card";
import { WorkAgreementsExclusionsRes } from "@/zustand/types/workAgreementT";

interface ExclusionsCardProps {
  exclusions: WorkAgreementsExclusionsRes[];
}

export const ExclusionsCard: React.FC<ExclusionsCardProps> = ({ exclusions }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-medium text-gray-500 mb-4">Uitsluitingen</h3>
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
    </Card>
  );
};
