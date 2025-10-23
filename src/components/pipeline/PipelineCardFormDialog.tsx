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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  PIPELINE_CATEGORY_VALUES,
  PipelineCardReq,
  PipelineCardRes,
  PipelineCategoryRes,
  PipelineCategoryValue,
} from "@/zustand/types/pipelineT";

const categoryEnumValues = PIPELINE_CATEGORY_VALUES as [PipelineCategoryValue, ...PipelineCategoryValue[]];

const formSchema = z.object({
  title: z.string().min(2, "Titel is verplicht"),
  description: z.string().optional(),
  color: z.string().min(1, "Kies een kleur"),
  send_email_automatic: z.boolean().default(false),
  mail_template: z.string().optional(),
  category: z.enum(categoryEnumValues, {
    required_error: "Categorie is verplicht",
  }),
});

export interface PipelineCardFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: PipelineCardRes | null;
  onSubmit: (values: PipelineCardReq) => Promise<void> | void;
  isSubmitting?: boolean;
  categories: PipelineCategoryRes[];
  defaultCategory?: PipelineCategoryValue;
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
  isSubmitting,
  categories,
  defaultCategory,
}: PipelineCardFormDialogProps) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      color: initial?.color ?? "#3b82f6",
      send_email_automatic: initial?.send_email_automatic ?? false,
      mail_template: initial?.mail_template ?? defaultTemplate,
      category: initial?.category ?? defaultCategory ?? categories[0]?.value ?? PIPELINE_CATEGORY_VALUES[0],
    },
  });

  useEffect(() => {
    form.reset({
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      color: initial?.color ?? "#3b82f6",
      send_email_automatic: initial?.send_email_automatic ?? false,
      mail_template: initial?.mail_template ?? defaultTemplate,
      category: initial?.category ?? defaultCategory ?? categories[0]?.value ?? PIPELINE_CATEGORY_VALUES[0],
    });
  }, [initial, form, open, categories, defaultCategory]);

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      title: values.title,
      description: values.description || "",
      color: values.color,
      send_email_automatic: values.send_email_automatic,
      mail_template: values.mail_template || "",
      category: values.category,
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
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categorie</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={categories.length === 0}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Kies een categorie" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
