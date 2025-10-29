
import React, { useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { CompanyRoleReq } from "@/zustand/types/companyT";

interface RoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CompanyRoleReq) => void;
  editingRoleId: string | null;
  isSubmitting?: boolean;
  defaultValues?: {
    name: string;
    description: string;
  };
}

export const RoleDialog: React.FC<RoleDialogProps> = ({
  open,
  onOpenChange,
  onSubmit,
  editingRoleId,
  isSubmitting = false,
  defaultValues = {
    name: "",
    description: "",
  },
}) => {

  const form = useForm<CompanyRoleReq>({
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      form.reset(defaultValues);
    }
  }, [defaultValues, form, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {editingRoleId ? "Rol bewerken" : "Nieuwe rol toevoegen"}
          </DialogTitle>
          <DialogDescription>
            {editingRoleId ? "Bewerk de geselecteerde rol" : "Voeg een nieuwe rol toe met aangepaste rechten"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <Input
              label="Rol naam"
              placeholder="Bijv. Manager, Verkoper, Monteur"
              disabled={isSubmitting}
              rules={{
                register: form.register,
                name: "name",
                options: {
                  required: "Rol naam is verplicht",
                },
                errors: form.formState.errors,
              }}
            />
            <Textarea
              label="Beschrijving"
              placeholder="Beschrijf de rol en verantwoordelijkheden"
              disabled={isSubmitting}
              rules={{
                register: form.register,
                name: "description",
                options: {
                  required: "Beschrijving is verplicht",
                },
                errors: form.formState.errors,
              }}
            />

            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {editingRoleId ? "Rol bijwerken" : "Rol toevoegen"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
