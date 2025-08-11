import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SelectSearchAsyncCreatable, Option } from "@/components/ui/react-select/select-search-async-creatable";
import { LeadRes } from "@/zustand/types/leadT";
import { getLeadsService } from "@/zustand/services/leadService";
import { useFormContext } from "react-hook-form";
import { QuotationReq } from "@/zustand/types/quotationT";
import PostalCode from "@/components/ui/postal-code";
import { AddressRes } from "@/zustand/types/addressT";

interface CustomerCardProps {
  disabled?: boolean;
  isCard?: boolean;
  className?: string;
}

export const CustomerCard: React.FC<CustomerCardProps> = ({
  disabled = false,
  isCard = true,
  className = "",
}) => {
  const {
    control,
    register,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useFormContext<QuotationReq>();

  const [defaultOptions, setDefaultOptions] = useState<Option[]>([]);

  useEffect(() => {
    loadOptions("").then(setDefaultOptions);
  }, []);

  const loadOptions = async (search: string): Promise<Option[]> => {
    const response = await getLeadsService({
      page: 1,
      per_page: 20,
      search,
      filters: {},
      sorts: {},
    });

    return response.result.data.map((lead: LeadRes) => ({
      label: `${lead.name} (${lead.email})`,
      value: lead.id,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      address: lead.address,
    }));
  };

  return isCard ? (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Klant</CardTitle>
        <CardDescription>Selecteer meerdere klanten</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <SelectSearchAsyncCreatable
          // isMulti
          label="Klant"
          isClearable
          defaultOptions={defaultOptions}
          loadOptions={loadOptions}
          isDisabled={disabled}
          rules={{
            name: "leads",
            control,
            options: {
              required: "Selecteer ten minste één klant",
            },
            errors
          }}
          onChange={(value) => {
            const address: AddressRes = value?.address as AddressRes;
            reset((prev) => ({
              ...prev,
              address: {
                ...address,
                postal_code: typeof address.postal_code === "string"
                  ? {
                    label: address.postal_code,
                    value: address.postal_code,
                  }
                  : address.postal_code,
              },
            }));
          }}
        />
        <PostalCode
          register={register}
          fieldPrefix="address"
          errors={errors}
          control={control}
          watch={watch}
          setValue={setValue}
        />
      </CardContent>
    </Card>
  ) : (
    <SelectSearchAsyncCreatable
      // isMulti
      label="Klant"
      isClearable
      defaultOptions={defaultOptions}
      loadOptions={loadOptions}
      isDisabled={disabled}
      rules={{
        name: "leads",
        control,
        options: {
          required: "Selecteer ten minste één klant",
        },
        errors
      }}
      onChange={(value) => {
        const address = value?.address;

        reset((prev) => ({
          ...prev,
          address: {
            ...address,
            postal_code: typeof address.postal_code === "string"
              ? {
                label: address.postal_code,
                value: address.postal_code,
              }
              : address.postal_code,
          },
        }));
      }}
    />
  );
};