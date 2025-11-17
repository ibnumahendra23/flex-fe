import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Building2, MapPin, Ban, Building2Icon, MailIcon } from "lucide-react";

import { useTranslation } from "react-i18next";
import StripeWrapper from "@/components/ui/payment-stripe/wrapper";
import { useForm } from "react-hook-form";
import PhoneNumber from "@/components/ui/phone-number";
import PostalCode from "@/components/ui/postal-code";
import { Dropzone } from "@/components/ui/drop-zone/Dropzone";
import { useShowMyCompany, useUpdateMyCompany } from "@/zustand/hooks/useSetting";
import { CompanyReq } from "@/zustand/types/companyT";
import { appendIfExists } from "@/utils/dataTransform";
import { useCrudPermission } from "@/hooks/usePermission";

export const CompanySettings: React.FC = () => {
  const { t } = useTranslation('dashboard');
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
      if (typeof address === "object" && address !== null) {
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
      }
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
                      className="mb-3 h-24 w-24 rounded-full object-cover shadow"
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
                label={t('companyCreate.label.name')}
                placeholder={t('companyCreate.placeholder.name')}
                id="companyName"
                type="text"
                icon={<Building2Icon className="h-5 w-5 text-gray-400" />}
                rules={{
                  register,
                  name: "name",
                  options: {
                    required: t('companyCreate.error.required.name'),
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
              <Input
                label={t('companyCreate.label.tax')}
                id="tax"
                placeholder={t('companyCreate.placeholder.tax')}
                type="text"
                rules={{
                  register,
                  name: "vat_number",
                  options: {
                    required: t('companyCreate.error.required.tax'),
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
              <Input
                label={t('companyCreate.label.kvk')}
                id="kvk"
                type="text"
                placeholder={t('companyCreate.placeholder.kvk')}
                rules={{
                  register,
                  name: "kvk_number",
                  options: {
                    required: t('companyCreate.error.required.kvk'),
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
              <Input
                label={t('companyCreate.label.website')}
                id="website"
                type="text"
                placeholder={t('companyCreate.placeholder.website')}
                rules={{
                  register,
                  name: "website",
                  options: {
                    required: t('companyCreate.error.required.website'),
                  },
                  errors,
                }}
                disabled={!canUpdate}
              />
            </div>
            <Textarea
              label={t('companyCreate.label.description')}
              id="description"
              placeholder={t('companyCreate.placeholder.description')}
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
                label={t('companyCreate.label.email')}
                placeholder={t('companyCreate.placeholder.email')}
                id={'companyEmail'}
                type="text"
                icon={<MailIcon className="h-5 w-5 " />}
                rules={{
                  register,
                  name: "email",
                  options: {
                    required: t('companyCreate.error.required.name'),
                  },
                  errors,
                }}
              />
              <PhoneNumber
                label={t('companyCreate.label.phone')}
                rules={{
                  control,
                  name: "phone",
                  options: {
                    required: t('companyCreate.error.required.phone')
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
              {t("settings.company.button.submit")}
            </Button>
          </CardContent>
        </Card>
      </form>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings.payment.title")}</CardTitle>
          <CardDescription>
            {t("settings.payment.description")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <StripeWrapper />
        </CardContent>
      </Card>
    </div >
  );
};
