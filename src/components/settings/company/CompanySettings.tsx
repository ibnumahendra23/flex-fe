import React, { useEffect } from "react";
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

export const CompanySettings: React.FC = () => {
  const { t } = useTranslation('dashboard');
  const showMyCompanyZ = useShowMyCompany();
  const updateMyCompanyZ = useUpdateMyCompany();

  const {
    control,
    handleSubmit,
    register,
    watch,
    setValue,
    reset,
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
    updateMyCompanyZ.mutateAsync(formData)
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(handleUpdate)} className="space-y-3">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-muted-foreground" />
              <div>
                <CardTitle>Bedrijfsgegevens</CardTitle>
                <CardDescription>
                  Beheer je bedrijfsinformatie die wordt weergegeven op offertes en facturen
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              <Dropzone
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
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            />
          </CardContent>

          <CardContent className="py-0">
            <Separator />
          </CardContent>

          <CardHeader>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <div>
                <CardTitle>Contact & Locatie</CardTitle>
                <CardDescription>
                  Contact- en adresgegevens van je bedrijf
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              />
            </div>

            <PostalCode
              register={register}
              fieldPrefix="address"
              errors={errors}
              control={control}
              watch={watch}
              setValue={setValue}
            />

            <Button type="submit"
              loading={updateMyCompanyZ.isPending}
            >
              {t("settings.company.button.submit")}
            </Button>
          </CardContent>
        </Card>
      </form>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Ban className="h-5 w-5 text-muted-foreground" />
            <div>
              <CardTitle>{t("settings.payment.title")}</CardTitle>
              <CardDescription>
                {t("settings.payment.description")}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <StripeWrapper />
        </CardContent>
      </Card>
    </div>
  );
};
