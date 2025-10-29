
import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { QuotationReq } from "@/zustand/types/quotationT";

export const QuoteDetailsForm: React.FC = () => {
  const { t } = useTranslation();
  const {
    register,
    formState: { errors },
  } = useFormContext<QuotationReq>();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          id="plannedStartDate"
          label="Geplande startdatum"
          type="date"
          rules={{
            register,
            name: "planned_start_date",
            options: {
              required: t('quotation.error.required.plannedStartDate'),
            },
            errors,
          }}
        />
        <Input
          id="expirationDate"
          label="Vervaldatum"
          type="date"
          rules={{
            register,
            name: "expiration_date",
            options: {
              required: t('quotation.error.required.expirationDate'),
            },
            errors,
          }}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Textarea
          id="description"
          label="Omschrijving"
          placeholder="Bijv. Dakrenovatie en isolatie"
          rules={{
            register,
            name: "description",
            options: {
              required: t('quotation.error.required.description'),
            },
            errors,
          }}
        />
        <Textarea
          id="notes"
          label="Notities"
          placeholder="Interne notities voor deze offerte"
          rows={3}
          rules={{
            register,
            name: "notes",
            options: {},
            errors,
          }}
        />
      </div>
    </div>
  );
};
