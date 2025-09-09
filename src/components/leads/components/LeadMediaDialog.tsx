
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Image, FileText, Plus, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { leadDetailMediaCategoryMap, LeadDetailMediaReq, LeadDetailMediaType } from "@/zustand/types/leadT";
import { Control, Controller, FieldValues, useFormContext } from "react-hook-form";
import { DropZoneAlpha } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { useTranslation } from "react-i18next";

interface LeadMediaProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: LeadDetailMediaReq) => void;
}
export const LeadMediaDialog: React.FC<LeadMediaProps> = (
  {
    open,
    onOpenChange,
    onSubmit
  }
) => {
  const { t } = useTranslation();
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<LeadDetailMediaReq>();


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Media Toevoegen
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Media Toevoegen</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input id="title" name="title" placeholder="Geef een omschrijving"
            label="Titel"
            rules={{
              register,
              name: "title",
              options: {
                required: "Titel is verplicht",
              },
              errors,
            }}
          />

          <div className="space-y-2">
            <Label htmlFor="media-category">Categorie</Label>
            <Controller
              name="category"
              control={control}
              defaultValue={leadDetailMediaCategoryMap.photo.value}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => field.onChange(value as LeadDetailMediaType)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecteer categorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(leadDetailMediaCategoryMap).map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <DropZoneAlpha
            label={"Upload bestanden"}
            rules={{
              name: "documents",
              control: control as unknown as Control<FieldValues>,
              options: {
                required: "Bestanden zijn verplicht",
                validate: {
                  maxFiles: (value) => {
                    const files = value as File[];
                    return files.length <= 5 || t("settings.attachment.error.maxFiles.files");
                  },
                },
              },
              errors: errors as FieldValues,
            }}
            // listUploaded={getMyAttachmentsZ}
            type={"agreement"}
          />

          <div className="flex justify-end">
            <Button type="submit">Upload</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
