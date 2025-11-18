import React from "react";
import { Button } from "@/components/ui/button";
import { Plus, PlusCircle } from "lucide-react";
import { Input } from "../ui/input";

interface RequestsHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCreateRequest: () => void;
}

export const RequestsHeader: React.FC<RequestsHeaderProps> = ({
  onCreateRequest,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <h1 className="text-3xl font-bold tracking-tight">Feature Requests</h1>
        <p className="text-sm text-muted-foreground">
          Stem op ideeën of doe een suggestie voor een nieuwe functionaliteit
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Input
          placeholder="Zoeken..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-[250px] max-w-sm"
        />
        <Button onClick={onCreateRequest}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Nieuw idee
        </Button>
      </div>
    </div>
  );
};
