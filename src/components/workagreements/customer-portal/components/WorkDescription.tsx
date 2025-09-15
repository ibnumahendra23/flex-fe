
import React from "react";
import { Card } from "@/components/ui/card";

interface WorkDescriptionProps {
  general_term_conditions: string;
}

export const WorkDescription: React.FC<WorkDescriptionProps> = ({ general_term_conditions }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-medium text-gray-500 mb-4 flex items-center gap-2">
        Algemene Voorwaarden
      </h3>
      <p className="whitespace-pre-line text-[14px]">{general_term_conditions}</p>
    </Card>
  );
};
