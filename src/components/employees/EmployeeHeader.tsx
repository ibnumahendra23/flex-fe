
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus, PlusCircle, Users } from "lucide-react";
import { useEmployeeDialog } from "./useEmployeeDialog";

export const EmployeeHeader = () => {
  const { openDialog } = useEmployeeDialog();

  // Fix the type issue by creating a handler that doesn't pass the event to openDialog
  const handleAddEmployee = () => {
    openDialog(); // Call without parameters to create a new employee
  };

  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-2">
        <Users className="h-6 w-6" />
        <h1 className="text-2xl font-semibold">Medewerkers</h1>
      </div>
      <Button onClick={handleAddEmployee}>
        <PlusCircle className="mr-2 h-4 w-4" />
        Nieuwe Medewerker
      </Button>
    </div>
  );
};
