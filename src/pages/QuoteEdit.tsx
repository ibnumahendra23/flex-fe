import { useEffect } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { QuoteDetailsForm } from "@/components/quotes/forms/QuoteDetailsForm";
import { LineItemsList } from "@/components/quotes/LineItemsList";
import { QuoteSummary } from "@/components/quotes/QuoteSummary";
import { QuoteHeader } from "@/components/quotes/header/QuoteHeader";
import { CustomerCard } from "@/components/quotes/customer/CustomerCard";
import { Control, FieldValues, FormProvider, useForm } from "react-hook-form";
import { QuotationReq, quotationStatusMap } from "@/zustand/types/quotationT";
import { useCreateQuotation, useGetQuotation, useUpdateQuotation } from "@/zustand/hooks/useQuotation";
import { mapApiErrorsToForm } from "@/utils/mapApiErrorsToForm";
import { appendAddress, appendAttachments, appendIfExists, appendItems, appendLeads } from "@/utils/dataTransform";
import { useGetMyAttachments } from "@/zustand/hooks/useSetting";
import { DropZoneAlpha } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { useTranslation } from "react-i18next";
import { formatDateToPayload } from "@/utils/format";
import { defaultParams } from "@/zustand/types/apiT";
import { useGetLead } from "@/zustand/hooks/useLead";

const defaultQuotationData: QuotationReq = {
  leads: "",
  title: "",
  description: "",
  notes: "",
  planned_start_date: "",
  status: Object.keys(quotationStatusMap)[0] as keyof typeof quotationStatusMap,
  address: {
    street: "",
    city: "",
    postal_code: "",
    house_number: "",
    province: "",
  },
  items: [
    {
      id: "",
      quantity: 1,
      unit: "",
      title: "",
      description: "",
      unit_price: "0",
      vat_amount: "0",
      total: 0,
      product_id: "",
      product_title: "",
      quote_id: "",
    },
  ],
  subtotal: 0,
  discount_amount: "0",
  discount_type: "percentage",
  total_amount: 0,
  attachments: []
};

const appendQuotation = (data: QuotationReq, isUpdate: boolean, appointmentId: string | null) => {
  const formData = new FormData();

  if (isUpdate) {
    appendIfExists(formData, '_method', "patch");
  }

  if (appointmentId) {
    appendIfExists(formData, "appointment_id", appointmentId);
  }

  appendIfExists(formData, "title", data.title);
  appendIfExists(formData, "description", data.description);
  appendIfExists(formData, "notes", data.notes);
  appendIfExists(formData, "planned_start_date", formatDateToPayload(data.planned_start_date));
  appendIfExists(formData, "status", data.status);
  appendIfExists(formData, "leads[]", typeof data.leads === "string" ? data.leads : data.leads.value);

  // appendLeads(formData, data.leads);
  appendAddress(formData, data.address);
  appendAttachments(formData, data.attachments);
  appendItems(formData, data);

  return formData;
}

const QuoteEdit = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string; }>();
  const [searchParams] = useSearchParams();
  const appointmentId = searchParams.get("appointment");
  const leadId = searchParams.get("lead");

  const getMyAttachmentsZ = useGetMyAttachments({ ...defaultParams, type: "quotation" });

  const createQuotationZ = useCreateQuotation();
  const updateQuotationZ = useUpdateQuotation();
  const getQuotationZ = useGetQuotation(id || "");

  const methods = useForm<QuotationReq>({
    defaultValues: defaultQuotationData,
  });

  const handleStore = async (data: QuotationReq) => {
    const formData = appendQuotation(data, false, appointmentId);
    await createQuotationZ.mutateAsync(formData);
  };

  const handleUpdate = async (data: QuotationReq) => {
    await updateQuotationZ.mutateAsync({ id: id || "", formData: appendQuotation(data, true, null) });
  }

  useEffect(() => {
    if (createQuotationZ.isError) {
      mapApiErrorsToForm(createQuotationZ.error.errors, methods.setError);
    }
  }, [createQuotationZ.isError, createQuotationZ.error, methods.setError]);

  useEffect(() => {
    if (updateQuotationZ.isError) {
      mapApiErrorsToForm(updateQuotationZ.error.errors, methods.setError);
    }
  }, [updateQuotationZ.isError, updateQuotationZ.error, methods.setError]);

  useEffect(() => {
    if (getQuotationZ.isSuccess && getQuotationZ.data.result) {
      const data = getQuotationZ.data.result;
      methods.reset({
        ...data,
        status: data.status,
        leads: data.leads[0] ? { value: data.leads[0].id, label: data.leads[0].name } : "",
        address: {
          ...data.address,
          postal_code: typeof data.address.postal_code === "string"
            ? {
              label: data.address.postal_code,
              value: data.address.postal_code,
            }
            : data.address.postal_code,
        },
        items: data.items.map((item) => ({
          ...item,
          unit: item.unit || "",
          quantity: Number(item.quantity),
          unit_price: item.unit_price !== undefined ? String(item.unit_price) : "",
          vat_amount: item.vat_amount !== undefined ? String(item.vat_amount).replace(".00", "") : "",
          total: Number(item.total),
        })),
        subtotal: Number(data.subtotal),
        discount_amount: String(data.discount_amount).replace(".00", ""),
        total_amount: Number(data.total_amount),
        attachments: data?.attachments?.map((file) =>
          file
        ),
      });
    }
  }, [getQuotationZ.isSuccess, getQuotationZ.data, methods]);


  const getLeadZ = useGetLead(leadId ?? "");
  useEffect(() => {
    if (leadId) {
      const lead = getLeadZ.data?.result;
      if (lead) {
        methods.setValue("leads", { value: lead.id, label: lead.name });
        methods.setValue("address", {
          ...lead.address,
          postal_code: typeof lead.address.postal_code === "string"
            ? {
              label: lead.address.postal_code,
              value: lead.address.postal_code,
            }
            : lead.address.postal_code,
        });
      }
    }
  }, [leadId, methods]);

  return (
    <Layout>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(id ? handleUpdate : handleStore)}>
          <div className="px-[24px] py-6 space-y-6">
            <QuoteHeader
              isEditing={!!id}
              loadingSubmit={createQuotationZ.isPending || updateQuotationZ.isPending}
              quotationNumber={getQuotationZ.isSuccess ? getQuotationZ.data.result.quote_number : ""}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <CustomerCard className="lg:col-span-5" />

              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle>Offerte details</CardTitle>
                  <CardDescription>Vul de details van de offerte in</CardDescription>
                </CardHeader>
                <CardContent>
                  <QuoteDetailsForm />
                </CardContent>
              </Card>

              <Card className="lg:col-span-12">
                <CardHeader>
                  <CardTitle>Offerteregels</CardTitle>
                  <CardDescription>Voeg producten en diensten toe aan de offerte</CardDescription>
                </CardHeader>
                <CardContent>
                  <LineItemsList />
                  <QuoteSummary />
                </CardContent>
              </Card>

              <Card className="lg:col-span-12">
                <CardHeader>
                  <CardTitle>Offerte bijlagen</CardTitle>
                  <CardDescription>Upload hier bestanden die relevant zijn voor de offerte, zoals contracten of aanvullende documenten.</CardDescription>
                </CardHeader>
                <CardContent>
                  <DropZoneAlpha
                    label={"Upload bestanden"}
                    multiple={true}
                    accept={{
                      "image/*": [".jpg", ".jpeg", ".png", ".webp"],
                      "application/pdf": [".pdf"],
                      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
                      "application/vnd.ms-excel": [".xls", ".xlsx"],
                      "text/plain": [".txt"],
                    }}
                    maxFiles={5}
                    maxSize={2 * 1024 * 1024}
                    rules={{
                      name: "attachments",
                      control: methods.control as unknown as Control<FieldValues>,
                      options: {
                      },
                      errors: methods.formState.errors as FieldValues,
                    }}
                    listUploaded={getMyAttachmentsZ}
                    type={"agreement"}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
        </form>
      </FormProvider>
    </Layout>
  );
};

export default QuoteEdit;
