
import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminFaqCategoryReq, AdminFaqCategoryRes } from "@/zustand/types/adminFaqT";
import { useForm } from "react-hook-form";

interface CategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (category: AdminFaqCategoryReq) => void;
  category?: AdminFaqCategoryRes | null;
}

export function CategoryDialog({
  open,
  onOpenChange,
  onSave,
  category
}: CategoryDialogProps) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm<AdminFaqCategoryReq>({
    defaultValues: category ? {
      name: category.name,
    } : {
      name: "",
    }
  });

  useEffect(() => {
    if (open) {
      reset(category ? {
        name: category.name,
      } : {
        name: "",
      });
    }
  }, [open, category, reset]);

  const onSubmit = (data: AdminFaqCategoryReq) => {
    onSave(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{category ? "Categorie bewerken" : "Nieuwe categorie"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Input
            label="Naam"
            id="name"
            placeholder="Naam van de categorie"
            rules={{
              register,
              name: "name",
              options: { required: "Naam is verplicht" },
              errors,
            }}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button type="submit">Opslaan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
