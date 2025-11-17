
import React from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

interface LeadActionsProps {
  onCreateClick: () => void;
  canCreate?: boolean;
}

export const LeadActions: React.FC<LeadActionsProps> = ({ onCreateClick, canCreate = true }) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
        <p className="text-muted-foreground">
          Beheer al je leads op één plek.
        </p>
      </div>
      {canCreate && (
        <Button onClick={onCreateClick}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nieuwe Lead
        </Button>
      )}
    </div>
  );
};
