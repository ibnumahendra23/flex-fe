
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LeadNoteReq } from "@/zustand/types/leadT";
import { Textarea } from "@/components/ui/textarea";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";

interface CreateLeadNoteDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: LeadNoteReq) => Promise<void>;
  isLoading?: boolean;

}

export const CreateLeadNoteDialog: React.FC<CreateLeadNoteDialogProps> = ({
  isOpen,
  onOpenChange,
  onSubmit,
  isLoading,
}) => {

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useFormContext<LeadNoteReq>();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Nieuwe Notitie Toevoegen
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Textarea
            label="Notitie"
            placeholder={"Typ hier je notitie..."}
            id="note"
            rules={{
              register,
              name: "notes",
              options: {
                required: "Notitie is verplicht"
              },
              errors,
            }}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button
              type="submit"
              loading={isLoading}
            >
              Voeg Notitie Toe
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
