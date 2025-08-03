import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { SelectSearchAsyncCreatable, Option } from "@/components/ui/react-select/select-search-async-creatable";
import { SelectSearchAsync } from "@/components/ui/react-select/select-search-async";
import { getMyTeamsService } from "@/zustand/services/settingService";
import { defaultParams } from "@/zustand/types/apiT";

interface EmployeePlanningHeaderProps {
  onNewQuotation: () => void;
}

export const EmployeePlanningHeader: React.FC<EmployeePlanningHeaderProps> = ({
  onNewQuotation,
}) => {
  const [params, setParams] = useState(defaultParams);
  const [defaultOptions, setDefaultOptions] = useState<Option[]>([]);

  const loadOptions = async (inputValue: string) => {
    const response = await getMyTeamsService({
      ...params,
      search: inputValue,
    });

    return response.result.data.map((item) => ({
      value: item.id,
      label: item.name
    }));
  };

  // useEffect(() => {
  //   if (open) {
  //     loadOptions("").then(setDefaultOptions);
  //   }
  // }, [open]);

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
            defaultOptions={defaultOptions}
            placeholder="Selecteer team"
            className="w-[200px]"
          />
        </div>
        <Button onClick={onNewQuotation} className="w-full sm:w-auto">
          <PlusCircle className="mr-2 h-4 w-4" />
          Nieuwe Afspraak
        </Button>
      </div>
    </div>
  );
};
