
import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FormProvider, useForm } from "react-hook-form";
import { FeatureRequestReq } from "@/zustand/types/featureRequestT";

interface CreateRequestDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: FeatureRequestReq) => Promise<void> | void;
  isSubmitting?: boolean;
}

export const CreateRequestDialog: React.FC<CreateRequestDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
}) => {
  const methods = useForm<FeatureRequestReq>({
    defaultValues: {
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (!isOpen) {
      methods.reset({
        title: "",
        description: "",
      });
    }
  }, [isOpen, methods]);

  const handleSubmit = methods.handleSubmit(async (values) => {
    await onSubmit(values);
    methods.reset();
    onClose();
  });

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const { register, formState } = methods;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Nieuw feature request</DialogTitle>
          <DialogDescription>
            Deel je idee voor een nieuwe functionaliteit of verbetering.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="title">Titel</Label>
              <Input
                id="title"
                placeholder="Korte titel voor je idee"
                {...register("title", { required: "Titel is verplicht" })}
                className={formState.errors.title ? "border-destructive" : ""}
              />
              {formState.errors.title && (
                <p className="text-destructive text-sm">{formState.errors.title.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Beschrijving</Label>
              <Textarea
                id="description"
                placeholder="Beschrijf je idee in detail..."
                rows={5}
                {...register("description", { required: "Beschrijving is verplicht" })}
                className={formState.errors.description ? "border-destructive" : ""}
              />
              {formState.errors.description && (
                <p className="text-destructive text-sm">{formState.errors.description.message}</p>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" type="button" onClick={onClose} disabled={isSubmitting}>
                Annuleren
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Bezig met indienen..." : "Request indienen"}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};
