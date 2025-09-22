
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
import { QuotationRevisionReq } from "@/zustand/types/quotationT";
import { useFormContext } from "react-hook-form";

interface QuoteRevisionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: QuotationRevisionReq) => void;
}

export const QuoteRevisionDialog: React.FC<QuoteRevisionDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useFormContext<QuotationRevisionReq>();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-xl text-primary">Revisie Aanvragen</DialogTitle>
          <DialogDescription className="text-gray-600">
            Geef aan welke aanpassingen u graag zou willen zien in de offerte.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="py-4">
            <Textarea
              placeholder="Beschrijf hier uw gewenste aanpassingen..."
              className="min-h-[150px] border border-gray-300 focus:border-primary focus:ring-primary"
              rules={{
                register,
                name: "revision_note",
                options: {
                  required: "Dit veld is verplicht.",
                },
                errors,
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button
              type="submit"
              className="bg-primary hover:bg-primary/90"
            >
              Verstuur Revisie Verzoek
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
