import React, { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import { useForm } from "react-hook-form";
import {
  EmailDefaultData,
  EmailSendKey,
  EmailSendReq,
  EmailSendType,
  emailSendTypeMap,
} from "@/zustand/types/emailT";
import { useSendEmail } from "@/zustand/hooks/useEmail";
import { appendIfExists } from "@/utils/dataTransform";
import { useParams } from "react-router-dom";
import { useGetMailTemplates, useShowMyCompany } from "@/zustand/hooks/useSetting";
import { defaultParams } from "@/zustand/types/apiT";
import { formatIsoToDate } from "@/utils/format";

interface SendEmailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: EmailSendType;
  defaultData?: EmailDefaultData;
  queryKey: EmailSendKey;
}

export const SendEmailDialog: React.FC<SendEmailDialogProps> = ({
  open,
  onOpenChange,
  type,
  defaultData,
  queryKey,
}) => {
  const { id } = useParams<{ id: string }>();
  const paramId = id ?? "";

  const sendEmailZ = useSendEmail();
  const getCompany = useShowMyCompany();

  const getMailTemplatesZ = useGetMailTemplates({ ...defaultParams, type: emailSendTypeMap[type].template });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<EmailSendReq>({
    defaultValues: {
      emails: defaultData?.email ?? "",
      subject: "",
      body: "",
    },
  });

  const closeAndReset = () => {
    onOpenChange(false);
    reset({
      emails: defaultData?.email ?? "",
      subject: "",
      body: "",
    });
  };

  const onSubmit = (data: EmailSendReq) => {
    const formData = new FormData();
    appendIfExists(formData, "emails[]", data.emails);
    appendIfExists(formData, "subject", data.subject);
    appendIfExists(formData, "body", data.body);

    sendEmailZ
      .mutateAsync({ id: paramId, type, queryKey, data: formData })
      .then(() => {
        closeAndReset();
      })
      .catch((error) => {
        console.error("Error sending email:", error);
      });
  };

  useEffect(() => {
    if (defaultData?.email) {
      setValue("emails", defaultData.email);
    }
  }, [defaultData, setValue]);

  useEffect(() => {
    const hasTemplates =
      getMailTemplatesZ.isSuccess &&
      Array.isArray(getMailTemplatesZ.data?.result?.data) &&
      getMailTemplatesZ.data.result.data.length > 0;

    const hasCompany = getCompany.isSuccess && Boolean(getCompany.data?.result);

    if (!hasTemplates || !hasCompany) return;

    const tpl = getMailTemplatesZ.data!.result.data[0];
    const companyName = getCompany.data!.result.name ?? "";


    if (tpl.subject) {
      const subject = tpl.subject
        .replace(/\[Referentie\]/g, defaultData?.reference || "")
        .replace(/\[Bedrijfsnaam\]/g, companyName);
      setValue("subject", subject);
    }


    if (tpl.content) {
      const body = tpl.content
        .replace(/\[Naam\]/g, defaultData?.name || "")
        .replace(/\[Bedrijfsnaam\]/g, companyName)
        .replace(/\[Referentie\]/g, defaultData?.reference || "")
        .replace(/\[Datum\]/g, formatIsoToDate(defaultData?.date || new Date().toISOString()))
        .replace(/<br\s*\/?>/gi, "\n");
      setValue("body", body);
    }
  }, [getMailTemplatesZ.isSuccess, getMailTemplatesZ.data, getCompany.isSuccess, getCompany.data, defaultData, setValue]);


  const titleByType: Record<EmailSendType, string> = {
    [emailSendTypeMap.quotes.value]: "Offerte verzenden",
    [emailSendTypeMap.invoices.value]: "Factuur verzenden",
    [emailSendTypeMap.agreements.value]: "Werkopdracht verzenden",
    [emailSendTypeMap.appointments.value]: "Afspraak verzenden",
    quotes: "",
    invoices: "",
    agreements: "",
    appointments: ""
  };

  const isSubmitting = sendEmailZ.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[600px] h-auto">
        <DialogHeader>
          <DialogTitle>{titleByType[type] || "E-mail verzenden"}</DialogTitle>
          <DialogDescription>
            Vul de e-mailgegevens in en druk op Verzenden
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4 pb-4">
            <Input
              id="emails"
              name="emails"
              label="E-mailadres"
              rules={{
                register,
                name: "emails",
                options: { required: "E-mailadres is verplicht" },
                errors,
              }}
            />
            <Input
              id="subject"
              name="subject"
              label="Onderwerp"
              rules={{
                register,
                name: "subject",
                options: { required: "Onderwerp is verplicht" },
                errors,
              }}
            />
            <Textarea
              id="body"
              label="Bericht"
              rows={14}
              rules={{
                register,
                name: "body",
                options: { required: "Bericht is verplicht" },
                errors,
              }}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={closeAndReset}
              disabled={isSubmitting}
            >
              Annuleren
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Verzenden
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};