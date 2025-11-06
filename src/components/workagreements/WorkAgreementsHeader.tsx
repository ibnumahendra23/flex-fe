import React from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

interface WorkAgreementsHeaderProps {
  onCreate: () => void;
  canCreate?: boolean;
}

export const WorkAgreementsHeader: React.FC<WorkAgreementsHeaderProps> = ({
  onCreate,
  canCreate = true,
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex-1">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          Werkovereenkomsten
        </h1>
        <p className="text-muted-foreground">
          Beheer alle werkovereenkomsten op één plek
        </p>
      </div>
      {canCreate && (
        <Button onClick={onCreate} className="w-full sm:w-auto">
          <PlusCircle className="mr-2 h-4 w-4" />
          Nieuwe Werkovereenkomst
        </Button>
      )}
    </div>
  );
};
