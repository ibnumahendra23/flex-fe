
import { useParams, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { InvoiceDetailsForm } from "@/components/invoices/forms/InvoiceDetailsForm";
import { LineItemsList } from "@/components/quotes/LineItemsList";
import { InvoiceHeader } from "@/components/invoices/header/InvoiceHeader";
import { CustomerCard } from "@/components/quotes/customer/CustomerCard";
import { Control, FieldValues, FormProvider, useForm } from "react-hook-form";
import { InvoiceCreditType, InvoiceReq, InvoiceSendReq, invoiceStatusMap } from "@/zustand/types/invoiceT";
import { appendAddress, appendAttachments, appendIfExists, appendItems } from "@/utils/dataTransform";
import { useCreateInvoice, useCreditInvoice, useGetInvoice, useSendInvoice, useUpdateInvoice } from "@/zustand/hooks/useInvoice";
import { QuoteSummary } from "@/components/quotes/QuoteSummary";
import { useEffect, useState } from "react";
import { SendInvoiceDialog } from "@/components/invoices/SendInvoiceDialog";
import { CreditInvoiceDialog } from "@/components/invoices/CreditInvoiceDialog";
import { DropZoneAlpha } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { useGetMyAttachments } from "@/zustand/hooks/useSetting";
import { formatDateToPayload } from "@/utils/format";
import { useGetLead } from "@/zustand/hooks/useLead";
import { defaultParams } from "@/zustand/types/apiT";

const defaultInvoiceData: InvoiceReq = {
  leads: "",
  description: "",
  notes: "",
  payment_date: new Date().toISOString().split("T")[0],
  expiration_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  status: Object.keys(invoiceStatusMap)[0] as keyof typeof invoiceStatusMap,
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
  attachments: [],
};

const defaultInvoiceSendData: InvoiceSendReq = {
  id: "",
  subject: "",
  message: "",
  email: "",
};

const appendInvoice = (data: InvoiceReq, isUpdate: boolean, appointmentId: string | null): FormData => {
  const formData = new FormData();

  if (isUpdate) {
    appendIfExists(formData, '_method', "patch");
  }

  if (appointmentId) {
    appendIfExists(formData, "appointment_id", appointmentId);
  }

  appendIfExists(formData, "description", data.description);
  appendIfExists(formData, "notes", data.notes);
  appendIfExists(formData, "payment_date", formatDateToPayload(data.payment_date));
  appendIfExists(formData, "expiration_date", formatDateToPayload(data.expiration_date));
  appendIfExists(formData, "status", data.status);
  appendIfExists(formData, "leads[]", typeof data.leads === "string" ? data.leads : data.leads.value);

  appendAddress(formData, data.address);
  // appendLeads(formData, data.leads);
  appendAttachments(formData, data.attachments);
  appendItems(formData, data);

  return formData;
}

const InvoiceEdit = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const appointmentId = searchParams.get("appointment");
  const leadId = searchParams.get("lead");

  const methods = useForm<InvoiceReq>({
    defaultValues: defaultInvoiceData,
  });

  const methodsSend = useForm<InvoiceSendReq>({
    defaultValues: defaultInvoiceSendData,
  });

  const createInvoiceZ = useCreateInvoice();
  const updateInvoiceZ = useUpdateInvoice();
  const getInvoiceZ = useGetInvoice(id || "");
  const creditInvoiceZ = useCreditInvoice();
  const sendInvoiceZ = useSendInvoice();

  const [modal, setModal] = useState({
    credit: false,
    send: false,
  });

  const getMyAttachmentsZ = useGetMyAttachments({
    ...defaultParams,
    type: "invoice",
  });

  const defaultAttachments = getMyAttachmentsZ.data?.result?.data || [];

  const handleStore = async (data: InvoiceReq) => {
    const formData = appendInvoice(data, false, appointmentId);
    await createInvoiceZ.mutateAsync(formData);
  };

  const handleUpdate = async (data: InvoiceReq) => {
    const formData = appendInvoice(data, true, null);
    await updateInvoiceZ.mutateAsync({ id: id || "", formData });
  }

  const handleOpenModal = (type: "send" | "credit") => {
    setModal((prev) => ({ ...prev, [type]: true }));
  };

  const handleSendInvoice = async (data: InvoiceSendReq) => {
    if (!id) return;
    await sendInvoiceZ.mutateAsync(data);
  };

  const handleCreditInvoice = async (type: InvoiceCreditType) => {
    if (!id) return;
    await creditInvoiceZ.mutateAsync({ id, type });
  };


  useEffect(() => {
    if (getInvoiceZ.isSuccess && getInvoiceZ.data.result) {
      const data = getInvoiceZ.data.result;
      methods.reset({
        ...data,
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
        discount_amount: Number(data.discount_amount).toString(),
        total_amount: Number(data.total_amount),
        attachments: data?.attachments?.map((file) =>
          file
        ),
      });
    }
  }, [getInvoiceZ.isSuccess, getInvoiceZ.data, methods]);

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
    <>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(id ? handleUpdate : handleStore)}>
          <Layout>
            <InvoiceHeader
              isEditing={!!id}
              loadingSubmit={createInvoiceZ.isPending || updateInvoiceZ.isPending}
              handleOpenModal={handleOpenModal}
            />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <CustomerCard />
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Factuur details</CardTitle>
                  <CardDescription>Vul de details van de factuur in</CardDescription>
                </CardHeader>
                <CardContent>
                  <InvoiceDetailsForm />
                </CardContent>
              </Card>
              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Factuurregels</CardTitle>
                  <CardDescription>Voeg producten en diensten toe aan de factuur</CardDescription>
                </CardHeader>
                <CardContent>
                  <LineItemsList />
                  <QuoteSummary />
                </CardContent>
              </Card>

              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Factuur bijlagen</CardTitle>
                  <CardDescription>
                    Voeg bijlagen toe aan de factuur
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <DropZoneAlpha
                    label="Bestanden hierheen slepen of klikken om te uploaden"
                    multiple={true}
                    rules={{
                      name: "attachments",
                      control: methods.control as unknown as Control<FieldValues>,
                      options: {},
                      errors: methods.formState.errors as FieldValues,
                    }}
                    defaultAttachments={id ? undefined : defaultAttachments}
                    type={"agreement"}
                  />
                </CardContent>
              </Card>
            </div>
          </Layout>

        </form>
      </FormProvider>

      {
        getInvoiceZ.isSuccess && getInvoiceZ.data.result && (
          <FormProvider {...methods}>
            <form onSubmit={methodsSend.handleSubmit(handleSendInvoice)}>
              <SendInvoiceDialog
                open={modal.send}
                onOpenChange={(open) => setModal((prev) => ({ ...prev, send: open }))}
                invoice={getInvoiceZ.data.result}
              />
            </form>
          </FormProvider>
        )
      }

      {
        getInvoiceZ.isSuccess && getInvoiceZ.data.result && (
          <CreditInvoiceDialog
            open={modal.credit}
            onOpenChange={(open) => setModal((prev) => ({ ...prev, credit: open }))}
            invoice={getInvoiceZ.data?.result}
            onSubmit={handleCreditInvoice}
          />
        )
      }
    </>
  );
};

export default InvoiceEdit;
