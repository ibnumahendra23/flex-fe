
import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";


import { QuotePortalLoading } from "@/components/customer-portal/quote/QuotePortalLoading";
import { QuotePortalNotFound } from "@/components/customer-portal/quote/QuotePortalNotFound";
import { QuotePortalContent } from "@/components/customer-portal/quote/QuotePortalContent";
import { FloatingActions } from "@/components/customer-portal/quote/FloatingActions";
import { QuoteRevisionDialog } from "@/components/customer-portal/quote/QuoteRevisionDialog";
import { AcceptQuoteDialog } from "@/components/customer-portal/quote/AcceptQuoteDialog";
import { RejectQuoteDialog } from "@/components/customer-portal/quote/RejectQuoteDialog";
import { useAcceptQuotationPortal, useDownloadQuotationPortal, useGetQuotationPortal, useRejectQuotationPortal, useRevisionQuotationPortal } from "@/zustand/hooks/useQuotation";
import { FormProvider, useForm } from "react-hook-form";
import { QuotationAcceptReq, QuotationRejectReq, QuotationRevisionReq } from "@/zustand/types/quotationT";
import { appendIfExists } from "@/utils/dataTransform";
import { useReactToPrint } from "react-to-print";

const CustomerPortalQuoteDetail = () => {
  const { id, quoteId } = useParams<{ id: string; quoteId: string }>();

  const methodsAccept = useForm<QuotationAcceptReq>({
    // defaultValues: defaultQuotationData,
  });

  const methodsReject = useForm<QuotationRejectReq>({
    // defaultValues: defaultQuotationData,
  });

  const methodsRevision = useForm<QuotationRevisionReq>({
    // defaultValues: defaultQuotationData,
  });

  const [modal, setModal] = useState({
    revision: false,
    accept: false,
    reject: false,
  });
  const printRef = useRef<HTMLDivElement>(null);

  const getQuotationPortalZ = useGetQuotationPortal(id || "", quoteId || "");
  const acceptQuotationPortalZ = useAcceptQuotationPortal();
  const rejectQuotationPortalZ = useRejectQuotationPortal();
  const revisionQuotationPortalZ = useRevisionQuotationPortal();
  const downloadQuotationPortalZ = useDownloadQuotationPortal();
  const quote = getQuotationPortalZ.data?.result;

  const handleAccept = () => {
    setModal((prev) => ({ ...prev, accept: true }));
  };

  const handleAcceptWithSignature = (data: QuotationAcceptReq) => {
    const formData = new FormData();
    appendIfExists(formData, "signature", data.signature);

    try {
      acceptQuotationPortalZ.mutateAsync({
        leadId: id || "",
        quoteId: quoteId || "",
        formData
      });
      setModal((prev) => ({ ...prev, accept: false }));
    } catch (error) {
      console.error("Error accepting quotation:", error);
    };
  }

  const handleRevisionRequest = () => {
    setModal((prev) => ({ ...prev, revision: true }));
  };

  const handleRevisionSubmit = (data: QuotationRevisionReq) => {
    const formData = new FormData();
    appendIfExists(formData, "revision_note", data.revision_note);

    try {
      revisionQuotationPortalZ.mutateAsync({
        leadId: id || "",
        quoteId: quoteId || "",
        formData
      });
      setModal((prev) => ({ ...prev, revision: false }));
    } catch (error) {
      console.error("Error requesting revision:", error);
    }

  };

  const handleReject = () => {
    setModal((prev) => ({ ...prev, reject: true }));
  };

  const handleRejectWithReason = (data: QuotationRejectReq) => {
    const formData = new FormData();
    appendIfExists(formData, "reason", data.reason);

    try {
      rejectQuotationPortalZ.mutateAsync({
        leadId: id || "",
        quoteId: quoteId || "",
        formData
      });
      setModal((prev) => ({ ...prev, reject: false }));
    } catch (error) {
      console.error("Error rejecting quotation:", error);
    }
  };

  const handleDownload = (leadId: string, quoteId: string) => {
    downloadQuotationPortalZ
      .mutateAsync({ leadId, quoteId })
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
        a.download = filename || `quotation_${quoteId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      })
      .catch((error) => {
        console.error("Error downloading quotation:", error);
      });
  };

  const handlePrint = useReactToPrint({ contentRef: printRef });



  if (getQuotationPortalZ.isLoading) {
    return <QuotePortalLoading />;
  }

  // if (!getQuotationPortalZ.isError) {
  //   return <QuotePortalNotFound />;
  // }

  if (!quote) {
    return <QuotePortalNotFound />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-4xl mx-auto p-4">
        <QuotePortalContent
          quote={quote}
          onDownload={handleDownload}
          onPrint={handlePrint}
          printRef={printRef}
        />
      </div>

      <FloatingActions
        onAccept={handleAccept}
        onRequestRevision={handleRevisionRequest}
        onReject={handleReject}
      />

      <FormProvider {...methodsRevision}>
        <QuoteRevisionDialog
          open={modal.revision}
          onOpenChange={(value) => setModal((prev) => ({ ...prev, revision: value }))}
          onSubmit={handleRevisionSubmit}
        />
      </FormProvider>

      <FormProvider {...methodsAccept}>
        <AcceptQuoteDialog
          open={modal.accept}
          onOpenChange={(value) => setModal((prev) => ({ ...prev, accept: value }))}
          onSubmit={handleAcceptWithSignature}
        />
      </FormProvider>

      <FormProvider {...methodsReject}>
        <RejectQuoteDialog
          open={modal.reject}
          onOpenChange={(value) => setModal((prev) => ({ ...prev, reject: value }))}
          onSubmit={handleRejectWithReason}
        />
      </FormProvider>
    </div>
  );
};

export default CustomerPortalQuoteDetail;
