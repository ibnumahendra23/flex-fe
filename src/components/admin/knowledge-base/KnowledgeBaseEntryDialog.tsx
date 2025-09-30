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


interface Option {
  value: string;
  label: string;
}

interface KnowledgeBaseEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (formData: FormData, isUpdate: boolean) => Promise<void> | void;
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
        ...initialValues, category_id: {
          value: initialValues.category.id,
          label: initialValues.category.name
        }
      });
    }
  }, [open, methods, initialValues]);

  const handleSubmit = methods.handleSubmit(async (values) => {
    const formData = new FormData();
    appendIfExists(formData, "question", values.question);
    appendIfExists(formData, "answer", values.answer);
    appendIfExists(formData, "status", values.status ?? mapFaqStatus.concept.value);
    appendIfExists(formData, "type", values.type);
    appendIfExists(formData, "category_id", typeof values.category_id === "string" ? values.category_id : values.category_id?.value);

    // const file = methods.getValues("attachment");

    // if (file) {
    //   appendIfExists(formData, "attachment", file);
    // }

    await onSubmit(formData, Boolean(entryId));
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
              <SelectSearchAsyncCreatable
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
            <div>
              <label className="text-sm font-medium text-muted-foreground">Bijlage (optioneel)</label>
              {/* <Input
                type="file"
                accept="image/*,video/*,application/pdf"
                rules={{
                  register: methods.register,
                  name: "attachment",
                  options: {},
                  errors: methods.formState.errors,
                }}
              /> */}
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
