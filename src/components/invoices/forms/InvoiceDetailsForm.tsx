import React from "react";
import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "react-i18next";
import { InvoiceReq } from "@/zustand/types/invoiceT";

export const InvoiceDetailsForm: React.FC = () => {
  const { t } = useTranslation();
  const {
    register,
    formState: { errors },
  } = useFormContext<InvoiceReq>();

  return (
    <div className="space-y-4">
      <Textarea
        id="description"
        label="Omschrijving"
        placeholder="Bijv. Factuur dakrenovatie"
        rules={{
          register,
          name: "description",
          options: {
            required: t("invoice.error.required.description"),
          },
          errors,
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          id="dueDate"
          type="date"
          label="Vervaldatum"
          rules={{
            register,
            name: "expiration_date",
            options: {
              required: t("invoice.error.required.dueDate"),
            },
            errors,
          }}
        />
        <Input
          id="paymentDate"
          type="date"
          label="Betaaldatum"
          rules={{
            register,
            name: "payment_date",
            options: {
              required: t("invoice.error.required.paymentDate"),
            },
            errors,
          }}
        />
      </div>

      <Textarea
        id="notes"
        label="Notities"
        placeholder="Interne notities voor deze factuur"
        rows={3}
        rules={{
          register,
          name: "notes",
          options: {},
          errors,
        }}
      />
    </div>
  );
};