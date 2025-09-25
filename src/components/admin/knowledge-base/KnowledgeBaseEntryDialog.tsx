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
import { KnowledgeBaseCategory } from "@/types/knowledge-base";
import { FormProvider, useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { appendIfExists } from "@/utils/dataTransform";

export type KnowledgeBaseEntryFormValues = {
  question: string;
  answer: string;
  type: string;
  category_id?: string;
  published: boolean;
  attachment?: FileList;
};

interface KnowledgeBaseEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (formData: FormData, isUpdate: boolean) => Promise<void> | void;
  entryId?: string;
  categories: KnowledgeBaseCategory[];
  isSubmitting?: boolean;
  initialValues?: Partial<KnowledgeBaseEntryFormValues>;
}

const entryTypes = [
  { value: "text", label: "Tekst" },
  { value: "image", label: "Afbeelding" },
  { value: "video", label: "Video" },
  { value: "article", label: "Artikel" },
];

export function KnowledgeBaseEntryDialog({
  open,
  onOpenChange,
  onSubmit,
  entryId,
  categories,
  isSubmitting,
  initialValues,
}: KnowledgeBaseEntryDialogProps) {
  const methods = useForm<KnowledgeBaseEntryFormValues>({
    defaultValues: {
      question: "",
      answer: "",
      type: "text",
      category_id: undefined,
      published: false,
    },
  });

  useEffect(() => {
    if (!open) {
      methods.reset({
        question: "",
        answer: "",
        type: "text",
        category_id: undefined,
        published: false,
        attachment: undefined,
      });
    } else if (initialValues) {
      methods.reset({
        question: initialValues.question ?? "",
        answer: initialValues.answer ?? "",
        type: initialValues.type ?? "text",
        category_id: initialValues.category_id ?? undefined,
        published: initialValues.published ?? false,
        attachment: undefined,
      });
    }
  }, [open, methods, initialValues]);

  const handleSubmit = methods.handleSubmit(async (values) => {
    const formData = new FormData();
    appendIfExists(formData, "question", values.question);
    appendIfExists(formData, "answer", values.answer);
    appendIfExists(formData, "type", values.type);
    appendIfExists(formData, "published", values.published ? "1" : "0");
    appendIfExists(formData, "category_id", values.category_id ?? "");

    const file = values.attachment?.item(0);
    if (file) {
      appendIfExists(formData, "attachment", file);
    }

    await onSubmit(formData, Boolean(entryId));
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>{entryId ? "FAQ bewerken" : "Nieuwe FAQ"}</DialogTitle>
          <DialogDescription>
            Vul de informatie van de kennisbank in.
          </DialogDescription>
        </DialogHeader>
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Vraag"
              placeholder="Bijv. Hoe maak ik een offerte?"
              rules={{
                register: methods.register,
                name: "question",
                options: {
                  required: "Vraag is verplicht",
                },
                errors: methods.formState.errors,
              }}
            />
            <Textarea
              label="Antwoord"
              placeholder="Beschrijf het antwoord"
              rows={4}
              rules={{
                register: methods.register,
                name: "answer",
                options: {
                  required: "Antwoord is verplicht",
                },
                errors: methods.formState.errors,
              }}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Type</label>
                <Select
                  value={methods.watch("type")}
                  onValueChange={(value) => methods.setValue("type", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecteer type" />
                  </SelectTrigger>
                  <SelectContent>
                    {entryTypes.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Categorie</label>
                <Select
                  value={methods.watch("category_id") ?? ""}
                  onValueChange={(value) => methods.setValue("category_id", value || undefined)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecteer categorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Geen categorie</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between rounded border p-3">
              <div>
                <p className="text-sm font-medium">Gepubliceerd</p>
                <p className="text-xs text-muted-foreground">Maak zichtbaar voor klanten</p>
              </div>
              <Switch
                checked={methods.watch("published")}
                onCheckedChange={(value) => methods.setValue("published", value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Bijlage (optioneel)</label>
              <Input
                type="file"
                accept="image/*,video/*,application/pdf"
                rules={{
                  register: methods.register,
                  name: "attachment",
                  options: {},
                  errors: methods.formState.errors,
                }}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuleren
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                Opslaan
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
