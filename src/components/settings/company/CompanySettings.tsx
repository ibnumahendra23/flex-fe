import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Building2, Building2Icon, MailIcon } from "lucide-react";

import StripeWrapper from "@/components/ui/payment-stripe/wrapper";
import { useForm } from "react-hook-form";
import PhoneNumber from "@/components/ui/phone-number";
import PostalCode from "@/components/ui/postal-code";
import { useShowMyCompany, useUpdateMyCompany } from "@/zustand/hooks/useSetting";
import { CompanyReq } from "@/zustand/types/companyT";
import { appendIfExists } from "@/utils/dataTransform";
import { useCrudPermission } from "@/hooks/usePermission";

export const CompanySettings: React.FC = () => {
  const showMyCompanyZ = useShowMyCompany();
  const updateMyCompanyZ = useUpdateMyCompany();
  const companyPermissions = useCrudPermission("settings.company");
  const canUpdate = companyPermissions.update;
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    register,
    watch,
    setValue,
    reset,
    clearErrors,
    formState: { errors }
  } = useForm<CompanyReq>({
    defaultValues: {
      name: '',
      description: '',
      vat_number: '',
      kvk_number: '',
      website: '',
      email: '',
      phone: '',
      logo_url: '',
      logo_public_id: '',
      address: {
        street: '',
        postal_code: { label: '', value: '' },
        house_number: '',
        house_number_addition: '',
        city: '',
        province: '',
      },
    },
  })

  useEffect(() => {
    if (showMyCompanyZ.isSuccess) {
      const { result } = showMyCompanyZ.data;
      let address = result.address;
      if (Array.isArray(address)) {
        address = address[0] || {};
      }
      reset({
        ...result,
        image: typeof result.image === "string" ? result.image : undefined,
        address: {
          ...address,
          postal_code:
            typeof address.postal_code === "string"
              ? { label: address.postal_code, value: address.postal_code }
              : address.postal_code,
        },
      });
      setLogoPreview(result.logo_url || null);
    }
  }, [showMyCompanyZ.isSuccess, showMyCompanyZ.data, reset]);


  const handleUpdate = async (data: CompanyReq) => {
    const formData = new FormData();

    appendIfExists(formData, "_method", "PUT");
    appendIfExists(formData, "name", data.name);
    appendIfExists(formData, "description", data.description || "");
    appendIfExists(formData, "vat_number", data.vat_number || "");
    appendIfExists(formData, "kvk_number", data.kvk_number || "");
    appendIfExists(formData, "website", data.website || "");
    appendIfExists(formData, "email", data.email || "");
    appendIfExists(formData, "phone", data.phone || "");

    if (data.address) {
      appendIfExists(formData, "address[street]", data.address.street || "");
      appendIfExists(formData, "address[postal_code]", typeof data.address.postal_code === "object"
        ? data.address.postal_code.value
        : data.address.postal_code || "");
      appendIfExists(formData, "address[house_number]", data.address.house_number || "");
      appendIfExists(formData, "address[house_number_addition]", data.address.house_number_addition || "");
      appendIfExists(formData, "address[city]", data.address.city || "");
      appendIfExists(formData, "address[province]", data.address.province || "");
    }

    if (data.image && data.image instanceof File) {
      appendIfExists(formData, "image", data.image);
    }
    if (!canUpdate) return;
    updateMyCompanyZ.mutateAsync(formData)
  };

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Extract first file
    const file = event.target.files?.[0];
    // Sync with RHF
    setValue("image", file as File, { shouldDirty: true });
    // Create preview URL
    setLogoPreview(file ? URL.createObjectURL(file) : null);
    // Clear validation error for image
    clearErrors("image");
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(handleUpdate)} className="space-y-3">
        <Card>
          <CardHeader>
            <CardTitle>Bedrijfsgegevens</CardTitle>
            <CardDescription>
              Beheer je bedrijfsinformatie die wordt weergegeven op offertes en facturen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* <Dropzone
                previewUrl={watch('logo_url')}
                rules={{
                  name: "image",
                  control,
                  errors,
                }}
                label="Upload bedrijfslogo"
                multiple={false}
                text="Upload een afbeelding"
                dropText="Sleep hierheen of klik om te uploaden."
                disabled={!canUpdate}
              /> */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Bedrijfslogo</label>
                <label
                  htmlFor="logoUpload"
                  className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-6 text-center text-sm text-slate-500 transition hover:border-primary hover:bg-primary/10 hover:shadow-sm focus-within:ring-2 focus-within:ring-primary/40 focus-within:ring-offset-2"
                >
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo preview"
                      className="mb-3 w-full h-24 object-contain"
                    />
                  ) : (
                    <div className="mb-3 flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-inner">
                      <Building2 className="h-8 w-8 text-primary" />
                    </div>
                  )}
                  <p className="text-xs text-slate-500">
                    Ondersteunt PNG, JPG, SVG tot 2&nbsp;MB
                  </p>
                </label>

                <input
                  id="logoUpload"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleLogoChange}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                label={"Bedrijfsnaam"}
                placeholder={"Bijv. Mijn Dakbedrijf B.V."}
                id="companyName"
                type="text"
                icon={<Building2Icon className="h-5 w-5 text-gray-400" />}
                rules={{
                  register,
                  name: "name",
                  options: {
                    required: "Bedrijfsnaam is verplicht",
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
              <Input
                label={"BTW-nummer bedrijf"}
                id="tax"
                placeholder={"NL123456789B01"}
                type="text"
                rules={{
                  register,
                  name: "vat_number",
                  options: {
                    required: "BTW-nummer van het bedrijf is verplicht",
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
              <Input
                label={"KVK-nummer bedrijf"}
                id="kvk"
                type="text"
                placeholder={"Bijv. 12345678"}
                rules={{
                  register,
                  name: "kvk_number",
                  options: {
                    required: "KVK-nummer van het bedrijf is verplicht",
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
              <Input
                label={"Website bedrijf"}
                id="website"
                type="text"
                placeholder={"https://jouwbedrijf.nl"}
                rules={{
                  register,
                  name: "website",
                  options: {
                    required: "Website van het bedrijf is verplicht",
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
            </div>
            <Textarea
              label={"Bedrijfsbeschrijving"}
              id="description"
              placeholder={"Voer een korte beschrijving van je bedrijf in"}
              rules={{
                register,
                name: "description",
                options: {
                  maxLength: 250,
                },
                errors,
              }}
              disabled={!canUpdate}
            />
          </CardContent>

          <CardContent className="py-0">
            <Separator />
          </CardContent>

          <CardHeader>
            <CardTitle>Contact & Locatie</CardTitle>
            <CardDescription>
              Contact- en adresgegevens van je bedrijf
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                label={"Bedrijfsemail"}
                placeholder={"dakbedrijf@bedrijf.nl"}
                id={'companyEmail'}
                type="text"
                icon={<MailIcon className="h-5 w-5 " />}
                rules={{
                  register,
                  name: "email",
                  options: {
                    required: "Bedrijfsnaam is verplicht",
                  },
                  errors,
                }}
              />
              <PhoneNumber
                label={"Telefoonnummer bedrijf"}
                rules={{
                  control,
                  name: "phone",
                  options: {
                    required: "Telefoonnummer van het bedrijf is verplicht"
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
            </div>

            <PostalCode
              register={register}
              fieldPrefix="address"
              errors={errors}
              control={control}
              watch={watch}
              setValue={setValue}
              disabled={!canUpdate}
            />

            <Button type="submit"
              loading={updateMyCompanyZ.isPending}
              disabled={!canUpdate}
            >
              {"Bedrijf bijwerken"}
            </Button>
          </CardContent>
        </Card>
      </form>

      <Card>
        <CardHeader>
          <CardTitle>{"Betaalmethode"}</CardTitle>
          <CardDescription>
            {"Voeg een betaalmethode toe om toegang tot alle functies te krijgen."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <StripeWrapper />
        </CardContent>
      </Card>
    </div >
  );
};
