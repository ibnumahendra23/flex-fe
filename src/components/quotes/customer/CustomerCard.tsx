import React, { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SelectSearchAsyncCreatable, Option } from "@/components/ui/react-select/select-search-async-creatable";
import { LeadRes } from "@/zustand/types/leadT";
import { getLeadsService } from "@/zustand/services/leadService";
import { useFormContext, Path } from "react-hook-form";
import { QuotationReq } from "@/zustand/types/quotationT";
import PostalCode from "@/components/ui/postal-code";
import { AddressRes, AddressReq } from "@/zustand/types/addressT";
import { useSearchParams } from "react-router-dom";
import { useGetLead } from "@/zustand/hooks/useLead";

interface CustomerCardProps {
  disabled?: boolean;
  isCard?: boolean;
  className?: string;
}

type LeadOption = Option & {
  email?: string;
  phone?: string;
  address?: AddressReq | AddressRes;
};

export const CustomerCard: React.FC<CustomerCardProps> = ({
  disabled = false,
  isCard = true,
  className = "",
}) => {
  const [searchParams] = useSearchParams();
  const leadId = searchParams.get("lead");

  const getLeadZ = useGetLead(leadId ?? "");
  
  const {
    control,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<QuotationReq>();

  const [defaultOptions, setDefaultOptions] = useState<LeadOption[]>([]);
  const [hasAppliedInitialLead, setHasAppliedInitialLead] = useState(false);

  const loadOptions = useCallback(async (search: string): Promise<LeadOption[]> => {
    const response = await getLeadsService({
      page: 1,
      per_page: 10,
      search,
    });

    return response.result.data.map((lead: LeadRes) => ({
      label: `${lead.name} (${lead.email})`,
      value: lead.id,
      email: lead.email,
      phone: lead.phone,
      address: lead.address,
    }));
  }, []);

  useEffect(() => {
    loadOptions("").then(setDefaultOptions);
  }, [loadOptions]);

  useEffect(() => {
    setHasAppliedInitialLead(false);
  }, [leadId]);

  const formatPostalCode = (postal?: AddressReq["postal_code"]) => {
    if (!postal) return "";
    if (typeof postal === "string") {
      return { label: postal, value: postal };
    }
    return postal;
  };

  const setAddressField = useCallback(
    (field: keyof AddressReq, value: AddressReq[typeof field]) => {
      setValue(`address.${field}` as Path<QuotationReq>, value as never, {
        shouldValidate: true,
        shouldDirty: true,
      });
    },
    [setValue]
  );

  const applyAddress = useCallback(
    (address?: AddressReq | AddressRes | null) => {
      if (!address) {
        setAddressField("street", "");
        setAddressField("postal_code", "");
        setAddressField("house_number", "");
        setAddressField("house_number_addition", "");
        setAddressField("city", "");
        setAddressField("province", "");
        return;
      }

      setAddressField("street", address.street ?? "");
      setAddressField("postal_code", formatPostalCode(address.postal_code) ?? "");
      setAddressField("house_number", address.house_number ?? "");
      setAddressField("house_number_addition", address.house_number_addition ?? "");
      setAddressField("city", address.city ?? "");
      setAddressField("province", address.province ?? "");
    },
    [setAddressField]
  );

  const handleLeadSelection = useCallback((leadOption: LeadOption | null) => {
    if (leadOption?.address) {
      applyAddress(leadOption.address);
    } else {
      applyAddress(null);
    }
  }, [applyAddress]);

  const selectedLead = watch("leads");

  useEffect(() => {
    if (!leadId || !getLeadZ.isSuccess || !getLeadZ.data?.result || hasAppliedInitialLead) return;

    const alreadySelected =
      (typeof selectedLead === "string" && selectedLead === leadId) ||
      (selectedLead &&
        typeof selectedLead === "object" &&
        "value" in selectedLead &&
        (selectedLead as LeadOption).value === leadId);

    if (alreadySelected) return;

    const lead = getLeadZ.data.result;
    const option: LeadOption = {
      value: lead.id,
      label: `${lead.name} (${lead.email})`,
      email: lead.email,
      phone: lead.phone,
      address: lead.address,
    };

    setValue("leads", option as unknown as QuotationReq["leads"], { shouldValidate: true });
    handleLeadSelection(option);
    setHasAppliedInitialLead(true);
  }, [getLeadZ.data, getLeadZ.isSuccess, leadId, selectedLead, setValue, handleLeadSelection, hasAppliedInitialLead]);
  
  return isCard ? (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Klant</CardTitle>
        <CardDescription>
          Informatie over de klant gekoppeld aan deze offerte.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <SelectSearchAsyncCreatable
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
          onChange={(newValue) => {
            if (!newValue || Array.isArray(newValue)) {
              handleLeadSelection(null);
              return;
            }
            handleLeadSelection(newValue as LeadOption);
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
        if (!value || Array.isArray(value)) {
          handleLeadSelection(null);
          return;
        }
        handleLeadSelection(value as LeadOption);
      }}
    />
  );
};
