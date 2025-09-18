import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { PipelineCardReq, PipelineCardRes } from "@/zustand/types/pipelineT";

const formSchema = z.object({
  title: z.string().min(2, "Titel is verplicht"),
  description: z.string().optional(),
  color: z.string().min(1, "Kies een kleur"),
  send_email_automatic: z.boolean().default(false),
  mail_template: z.string().optional(),
});

export interface PipelineCardFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: PipelineCardRes | null;
  onSubmit: (values: PipelineCardReq) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
  isSubmitting?: boolean;
  isDeleting?: boolean;
}

const defaultTemplate = `Beste [Naam],

Uw verzoek is verplaatst naar de fase: [Fase]. Wij nemen spoedig contact met u op.

Met vriendelijke groet,
Het team`;

export const PipelineCardFormDialog = ({
  open,
  onOpenChange,
  initial,
  onSubmit,
  onDelete,
  isSubmitting,
  isDeleting,
}: PipelineCardFormDialogProps) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      color: initial?.color ?? "#3b82f6",
      send_email_automatic: initial?.send_email_automatic ?? false,
      mail_template: initial?.mail_template ?? defaultTemplate,
    },
  });

  useEffect(() => {
    form.reset({
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      color: initial?.color ?? "#3b82f6",
      send_email_automatic: initial?.send_email_automatic ?? false,
      mail_template: initial?.mail_template ?? defaultTemplate,
    });
  }, [initial, form, open]);

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      title: values.title,
      description: values.description || "",
      color: values.color,
      send_email_automatic: values.send_email_automatic,
      mail_template: values.mail_template || "",
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{initial ? "Fase bewerken" : "Nieuwe fase"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Titel</FormLabel>
                  <FormControl>
                    <Input placeholder="Naam van de fase" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Beschrijving</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Optionele beschrijving" rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kleur</FormLabel>
                  <FormControl>
                    <Input type="color" className="h-9" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="send_email_automatic"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-sm">Automatische e-mail</FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Verstuur automatisch een e-mail wanneer items deze fase binnenkomen.
                    </p>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

            {form.watch("send_email_automatic") && (
              <FormField
                control={form.control}
                name="mail_template"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>E-mail template</FormLabel>
                    <FormControl>
                      <Textarea rows={4} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="flex justify-between">
              {initial && onDelete ? (
                <Button type="button" variant="destructive" onClick={() => onDelete()} disabled={isDeleting}>
                  {isDeleting ? "Verwijderen..." : "Verwijderen"}
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Opslaan..." : "Opslaan"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
