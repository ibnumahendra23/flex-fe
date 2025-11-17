import React, { useCallback, useEffect, useState } from "react";

import { ExpenseReq, ExpenseStatusMap, ExpenseTypeMap } from "@/zustand/types/expenseT";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { useTranslation } from "react-i18next";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { InputCurrency } from "../ui/input-currency";
import { InputTags } from "../ui/input-tags";
import { SelectSearchAsync, Option } from "@/components/ui/react-select/select-search-async";
import { getProjectsService } from "@/zustand/services/projectService";
import { defaultParams } from "@/zustand/types/apiT";

interface ExpenseFormProps {
  isEditing?: boolean;
  initialProject?: Option | null;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({
  isEditing = false,
  initialProject = null,
}) => {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<ExpenseReq>();

  const watchedAmount = useWatch({ name: "amount", control });
  const watchedPercentage = useWatch({ name: "percentage", control });
  const [selectedProject, setSelectedProject] = useState<Option | null>(initialProject);

  const loadProjectOptions = useCallback(async (inputValue: string) => {
    try {
      const response = await getProjectsService({
        ...defaultParams,
        page: 1,
        per_page: 10,
        search: inputValue,
      });
      const projects = response.result?.data ?? [];
      return projects.map((project) => ({
        value: project.id,
        label: project.name,
      }));
    } catch (error) {
      console.error("Failed to fetch projects", error);
      return [];
    }
  }, []);

  useEffect(() => {
    setSelectedProject(initialProject ?? null);
    if (initialProject?.value) {
      setValue("project_id", initialProject.value);
    }
  }, [initialProject, setValue]);

  const handleProjectChange = (option: Option | null) => {
    setSelectedProject(option);
    setValue("project_id", option?.value ?? null);
  };

  useEffect(() => {
    const amount = parseFloat(String(watchedAmount));
    const percentage = parseFloat(String(watchedPercentage));

    if (!isNaN(amount) && !isNaN(percentage)) {
      const vat = (amount * percentage) / 100;
      const total = amount + vat;

      setValue("vat_amount", parseFloat(vat.toFixed(2)));
      setValue("total_amount", parseFloat(total.toFixed(2)));
    }
  }, [watchedAmount, watchedPercentage, setValue]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Bedrijf"
                id="company"
                name="company"
                rules={{
                  register,
                  name: "company",
                  options: {
                    required: 'Bedrijf is verplicht',
                  },
                  errors,
                }}
              />
              <Input
                id="due_date"
                label="Geplande startdatum"
                type="date"
                rules={{
                  register,
                  name: "due_date",
                  options: {
                    required: 'Geplande startdatum is verplicht',
                  },
                  errors,
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <InputCurrency
                id="amount"
                label="Bedrag (excl. BTW)"
                rules={{
                  control,
                  name: "amount",
                  options: { required: 'Bedrag is verplicht' },
                  errors,
                }}
              />
              <InputCurrency
                id="percentage"
                label="BTW percentage"
                isPercent
                rules={{
                  control,
                  name: "percentage",
                  options: {
                    required: 'BTW percentage is verplicht',
                    validate: {
                      range: value => {
                        const numValue = parseFloat(value as string);
                        return (numValue >= 0 && numValue <= 100) || 'BTW percentage moet tussen 0 en 100 liggen';
                      }
                    }
                  },
                  errors,
                }}
              />
              <InputCurrency
                id="vat_amount"
                label="BTW bedrag"
                disabled={true}
                rules={{
                  control,
                  name: "vat_amount",
                  options: { required: 'BTW bedrag is verplicht' },
                  errors,
                }}
              />
              <InputCurrency
                id="total_amount"
                label="Totaalbedrag (incl. BTW)"
                disabled={true}
                rules={{
                  control,
                  name: "total_amount",
                  options: { required: 'Totaalbedrag is verplicht' },
                  errors,
                }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectSearchAsync
                label="Project (optioneel)"
                placeholder="Koppel aan project"
                cacheOptions
                defaultOptions
                value={selectedProject}
                loadOptions={loadProjectOptions}
                onChange={(option) => handleProjectChange(option as Option | null)}
              />
              <div>
                <Label htmlFor="type">Type uitgave</Label>
                <Controller
                  control={control}
                  name="type"
                  rules={{ required: 'Type uitgave is verplicht' }}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      defaultValue={field.value || ""}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecteer type" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(ExpenseTypeMap).map(([value, option]) => (
                          <SelectItem key={value} value={value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>        
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Textarea
                label="Omschrijving"
                id="description"
                name="description"
                placeholder="Geef een gedetailleerde omschrijving van de uitgave..."
                rules={{
                  register,
                  name: "description",
                  options: {
                    required: 'Omschrijving is verplicht',
                  },
                  errors,
                }}
              />

              <Textarea
                label="Notities"
                id="notes"
                name="notes"
                rows={3}
                placeholder="Aanvullende notities voor deze uitgave..."
                rules={{
                  register,
                  name: "notes",
                  options: {},
                  errors,
                }}
              />
            </div>

            <InputTags
              label="Tags"
              rules={{
                control,
                name: "tags",
                errors,
              }}
            />

            {/* <DropZoneAlpha
              label="Upload Files"
              multiple={true}
              accept={{
                "image/*": [".jpg", ".jpeg", ".png", ".webp"],
                "application/pdf": [".pdf"],
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
                "application/vnd.ms-excel": [".xls", ".xlsx"],
                "text/plain": [".txt"],
              }}
              maxFiles={2}
              maxSize={2 * 1024 * 1024}
              rules={{
                name: "attachments",
                control: control as unknown as Control<FieldValues>,
                options: {
                  required: t('expense.error.required.attachments'),
                  validate: {
                    maxFiles: (value) => {
                      const files = value as File[];
                      return files.length <= 2 || t('expense.error.maxFiles.attachments');
                    },
                  },
                },
                errors: errors as FieldErrors<FieldValues>,
              }}
              type={"agreement"}
            /> */}
          </div>
        </CardContent>
      </Card>
      {/* <ReceiptSection isEditing={isEditing} /> */}
    </div>
  );
};
