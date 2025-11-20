import { useRef, useState } from "react";
import { useParams } from "react-router-dom";

import { InvoicePortalLoading } from "@/components/customer-portal/invoice/InvoicePortalLoading";
import { InvoicePortalNotFound } from "@/components/customer-portal/invoice/InvoicePortalNotFound";
import { InvoicePortalContent } from "@/components/customer-portal/invoice/InvoicePortalContent";
import { FloatingActions } from "@/components/customer-portal/invoice/FloatingActions";
import { InvoiceRevisionDialog } from "@/components/customer-portal/invoice/InvoiceRevisionDialog";
import { FormProvider, useForm } from "react-hook-form";
import { InvoiceRevisionReq, invoiceStatusMap } from "@/zustand/types/invoiceT";
import { appendIfExists } from "@/utils/dataTransform";
import { useDownloadInvoicePortal, useGetInvoicePortal, useRevisionInvoicePortal } from "@/zustand/hooks/useInvoice";
import { useReactToPrint } from "react-to-print";

const CustomerPortalInvoiceDetail = () => {
  const { id, invoiceId } = useParams<{ id: string; invoiceId: string }>();

  const methodsRevision = useForm<InvoiceRevisionReq>();
  const [modal, setModal] = useState({ revision: false });
  const [isRedirectingPayment, setIsRedirectingPayment] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  const getInvoicePortalZ = useGetInvoicePortal(id || "", invoiceId || "");
  const revisionInvoicePortalZ = useRevisionInvoicePortal();
  const downloadInvoicePortalZ = useDownloadInvoicePortal();
  const invoice = getInvoicePortalZ.data?.result;
  const paymentUrl = invoice?.payment_url;

  const canRequestRevision = invoice?.status === invoiceStatusMap.sent.value;
  const canPayInvoice = invoice?.status === invoiceStatusMap.sent.value && !!paymentUrl;
  const showActions = canRequestRevision || canPayInvoice;

  const handlePrint = useReactToPrint({ contentRef: printRef });

  const handleDownload = (leadId: string, invoiceId: string) => {
    downloadInvoicePortalZ
      .mutateAsync({ leadId, invoiceId })
      .then(({ blob, filename }) => {
        if (blob.type && blob.type.indexOf("pdf") === -1) {
          blob.text().then((txt) => {
            console.error("Download returned non-PDF:", txt);
          });
          return;
        }

        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename || `invoice_${invoiceId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      })
      .catch((error) => {
        console.error("Error downloading invoice:", error);
      });
  };

  const handleReviseModal = () => {
    if (!canRequestRevision) return;
    setModal((prev) => ({ ...prev, revision: true }));
  };

  const handleRevisionSubmit = async (data: InvoiceRevisionReq) => {
    const formData = new FormData();
    appendIfExists(formData, "revision_note", data.revision_note);

    try {
      await revisionInvoicePortalZ.mutateAsync({
        leadId: id || "",
        invoiceId: invoiceId || "",
        formData,
      });
      setModal((prev) => ({ ...prev, revision: false }));
      methodsRevision.reset();
    } catch (error) {
      console.error("Error requesting invoice revision:", error);
    }
  };

  const handlePayment = () => {
    if (!paymentUrl) {
      console.error("Payment URL is not available for this invoice.");
      return;
    }

    setIsRedirectingPayment(true);
    window.open(paymentUrl, '_blank');
    setIsRedirectingPayment(false);
  };

  if (getInvoicePortalZ.isLoading) {
    return <InvoicePortalLoading />;
  }

  if (!invoice) {
    return <InvoicePortalNotFound />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-4xl mx-auto p-4">
        <InvoicePortalContent
          invoice={invoice}
          onDownload={handleDownload}
          onPrint={handlePrint}
          printRef={printRef}
        />
      </div>

      {showActions && (
        <FloatingActions
          onRequestRevision={handleReviseModal}
          onPay={handlePayment}
          disableRevision={!canRequestRevision || revisionInvoicePortalZ.isPending}
          disablePay={!canPayInvoice}
          isPaying={isRedirectingPayment}
        />
      )}

      <FormProvider {...methodsRevision}>
        <InvoiceRevisionDialog
          open={modal.revision}
          onOpenChange={(value) => setModal((prev) => ({ ...prev, revision: value }))}
          onSubmit={handleRevisionSubmit}
        />
      </FormProvider>
    </div>
  );
};

export default CustomerPortalInvoiceDetail;
