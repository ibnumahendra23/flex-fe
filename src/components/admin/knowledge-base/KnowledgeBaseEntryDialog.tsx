import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FormProvider, useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { appendIfExists } from "@/utils/dataTransform";
import { AdminFaqReq, AdminFaqRes, AdminFaqType, mapFaqStatus, mapFaqType } from "@/zustand/types/adminFaqT";
import { Switch } from "@/components/ui/switch";
import { SelectSearchAsyncCreatable } from "@/components/ui/react-select/select-search-async-creatable";
import { getAdminFaqCategoriesService } from "@/zustand/services/adminFaqService";
import { defaultParams } from "@/zustand/types/apiT";
import { SelectSearchAsync } from "@/components/ui/react-select/select-search-async";
import { Dropzone } from "@/components/ui/drop-zone/Dropzone";


interface Option {
  value: string;
  label: string;
}

interface KnowledgeBaseEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (formData: AdminFaqReq, isUpdate: boolean) => Promise<void> | void;
  entryId?: string;
  isSubmitting?: boolean;
  initialValues?: AdminFaqRes;
}

const defaultValues: AdminFaqReq = {
  question: "",
  answer: "",
  status: "published",
  type: "text",
  category_id: ""
}

export function KnowledgeBaseEntryDialog({
  open,
  onOpenChange,
  onSubmit,
  entryId,
  isSubmitting,
  initialValues,
}: KnowledgeBaseEntryDialogProps) {
  const [defaultOptions, setDefaultOptions] = useState<Option[]>([]);
  const [params, setParams] = useState(defaultParams);

  const methods = useForm<AdminFaqReq>({
    defaultValues: defaultValues
  });

  useEffect(() => {
    if (!open) {
      methods.reset(defaultValues);
    } else if (initialValues) {
      methods.reset({
        ...initialValues,
        category_id: {
          value: initialValues.category?.id,
          label: initialValues.category?.name
        },
        // attachment: initialValues.url ?? ""
      });
    }
  }, [open, methods, initialValues]);

  const handleSubmit = methods.handleSubmit(async (values) => {
    await onSubmit(values, Boolean(entryId));
  });

  const loadOptions = async (inputValue: string) => {
    const response = await getAdminFaqCategoriesService({
      ...params,
      search: inputValue,
    });

    return response.result.data.map((item) => ({
      value: item.id,
      label: item.name
    }));
  };

  useEffect(() => {
    if (open) {
      loadOptions("").then(setDefaultOptions);
    }
  }, [open]);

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
              <div className="space-y-1">
                <label className="text-sm font-medium text-muted-foreground">Type</label>
                <Select
                  value={methods.watch("type")}
                  onValueChange={(value: AdminFaqType) => methods.setValue("type", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecteer type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(mapFaqType).map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <SelectSearchAsync
                id="category"
                label="Categorie"
                loadOptions={loadOptions}
                defaultOptions={defaultOptions}
                rules={{
                  name: "category_id",
                  control: methods.control,
                  options: { required: "Categorie is verplicht" },
                  errors: methods.formState.errors
                }}
              />
            </div>
            <div className="flex items-center justify-between rounded border p-3">
              <div>
                <p className="text-sm font-medium">Gepubliceerd</p>
                <p className="text-xs text-muted-foreground">Maak zichtbaar voor klanten</p>
              </div>
              <Switch
                checked={methods.watch("status") === mapFaqStatus.published.value}
                onCheckedChange={(value) => methods.setValue("status", value ? mapFaqStatus.published.value : mapFaqStatus.concept.value)}
              />
            </div>
            {methods.watch("type") !== mapFaqType.text.value && (
              <Dropzone
                previewUrl={initialValues?.url ?? ""}
                accept={methods.watch("type") === mapFaqType.image.value ? "image/*" : "video/*"}
                rules={{
                  name: "attachment",
                  control: methods.control,
                  options: {
                    required: methods.watch("type") !== mapFaqType.text.value ? "Bijlage is verplicht" : false,
                  },
                  errors: methods.formState.errors,
                }}
                label="Upload bijlage"
                multiple={false}
                text="Upload een afbeelding"
                dropText="Sleep hierheen of klik om te uploaden."
              />
            )}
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
