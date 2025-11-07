import React, { FormEventHandler, useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useFormContext } from "react-hook-form";
import { ProjectLeadReq } from "@/zustand/types/projectT";
import { SelectSearchAsync } from "@/components/ui/react-select/select-search-async";
import { getLeadsService } from "@/zustand/services/leadService";
import { LeadRes } from "@/zustand/types/leadT";
import { Option } from "@/components/ui/react-select/select-search-async-creatable";

interface ProjectLeadsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  handleStore: FormEventHandler<HTMLFormElement>;
}

const mapLeadToOption = (lead: LeadRes): Option => ({
  value: lead.id,
  label: [lead.name, lead.email, lead.phone].filter(Boolean).join(" • "),
});

export const ProjectLeadsDialog: React.FC<ProjectLeadsDialogProps> = ({ open, onOpenChange, handleStore }) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<ProjectLeadReq>();

  const [defaultOptions, setDefaultOptions] = useState<Option[]>([]);

  const loadOptions = async (search: string): Promise<Option[]> => {
    const response = await getLeadsService({
      page: 1,
      per_page: 50,
      search,
      filters: {},
      sorts: {},
    });
    return response.result.data.map(mapLeadToOption);
  };

  useEffect(() => {
    loadOptions("").then(setDefaultOptions);
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Leads koppelen</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleStore}>
          <div className="space-y-4 py-4">
            <SelectSearchAsync
              isMulti
              isClearable
              defaultOptions={defaultOptions}
              loadOptions={loadOptions}
              rules={{
                name: "leads",
                control,
                options: {
                  required: "Selecteer ten minste één lead",
                },
                errors,
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)} type="button">
              Annuleren
            </Button>
            <Button type="submit">Koppelen</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
