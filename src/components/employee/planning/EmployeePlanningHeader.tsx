import React from "react";
import { Option } from "@/components/ui/react-select/select-search-async-creatable";
import { SelectSearchAsync } from "@/components/ui/react-select/select-search-async";

interface EmployeePlanningHeaderProps {
  selectedTeam: Option | null;
  setSelectedTeam: (team: Option | null) => void;
  loadOptions: (inputValue: string) => Promise<Option[]>;
}

export const EmployeePlanningHeader: React.FC<EmployeePlanningHeaderProps> = ({
  selectedTeam,
  setSelectedTeam,
  loadOptions
}) => {

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex-1">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          Planning
        </h1>
        <p className="text-muted-foreground">
          Beheer uw dagelijkse afspraken en taken
        </p>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-full">
          <SelectSearchAsync
            loadOptions={loadOptions}
            defaultOptions
            value={selectedTeam}
            onChange={(val) => setSelectedTeam(val as Option)}
            placeholder="Selecteer team"
            className="w-[200px]"
            isClearable={false}
          />
        </div>
      </div>
    </div>
  );
};
