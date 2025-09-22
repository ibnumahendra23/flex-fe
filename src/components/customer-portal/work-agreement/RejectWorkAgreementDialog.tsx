import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { WorkAgreementRejectReq } from "@/zustand/types/workAgreementT";
import { useFormContext } from "react-hook-form";

interface RejectWorkAgreementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: WorkAgreementRejectReq) => void;
}

export const RejectWorkAgreementDialog: React.FC<RejectWorkAgreementDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
}) => {
  const { register, handleSubmit, formState: { errors } } = useFormContext<WorkAgreementRejectReq>();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Werkovereenkomst weigeren</DialogTitle>
          <DialogDescription>
            Geef alstublieft aan waarom u deze overeenkomst afwijst. Dit helpt ons om onze service te verbeteren.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reason">Reden van afwijzing</Label>
              <Textarea
                id="reason"
                placeholder="Bijv. te hoge prijs, andere leverancier gekozen, etc."
                rows={4}
                rules={{
                  register,
                  name: "reject_reason",
                  options: {
                    required: "Dit veld is verplicht.",
                  },
                  errors,
                }}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button variant="destructive" type="submit">
              Bevestig afwijzing
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

