import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Signature from "@/components/customer/Signature";
import { QuotationAcceptReq } from "@/zustand/types/quotationT";
import { Controller, useFormContext } from "react-hook-form";

interface AcceptQuoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: QuotationAcceptReq) => void;
}

export const AcceptQuoteDialog: React.FC<AcceptQuoteDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
}) => {

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useFormContext<QuotationAcceptReq>();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Offerte accepteren</DialogTitle>
          <DialogDescription>
            Om uw acceptatie te bevestigen vragen wij u een handtekening te plaatsen.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              Door te ondertekenen gaat u akkoord met de voorwaarden en geeft u opdracht tot het uitvoeren van de werkzaamheden zoals beschreven in de offerte.
            </p>

            <Controller
              name="customer_signature"
              control={control}
              render={({ field }) => (
                <Signature onSignatureFileChange={field.onChange} />
              )}
            />

            {errors.customer_signature && (
              <p className="text-red-500 text-sm">
                {errors.customer_signature.message || "Handtekening is verplicht."}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button type="submit">
              Accepteren & ondertekenen
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
