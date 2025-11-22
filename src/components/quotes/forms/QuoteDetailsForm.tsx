
import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useFormContext } from "react-hook-form";
import { QuotationReq } from "@/zustand/types/quotationT";

export const QuoteDetailsForm: React.FC = () => {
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
              required: "Geplande startdatum is verplicht",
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
              required: "Vervaldatum is verplicht",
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
              required: "Omschrijving is verplicht",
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
