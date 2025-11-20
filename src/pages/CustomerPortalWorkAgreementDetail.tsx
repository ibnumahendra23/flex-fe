import { useState, useRef } from "react";
import { useParams } from "react-router-dom";

import { WorkAgreementPortalLoading } from "@/components/customer-portal/work-agreement/WorkAgreementPortalLoading";
import { WorkAgreementPortalNotFound } from "@/components/customer-portal/work-agreement/WorkAgreementPortalNotFound";
import { WorkAgreementPortalContent } from "@/components/customer-portal/work-agreement/WorkAgreementPortalContent";
import { FloatingActions } from "@/components/customer-portal/work-agreement/FloatingActions";
import { WorkAgreementRevisionDialog } from "@/components/customer-portal/work-agreement/WorkAgreementRevisionDialog";
import { AcceptWorkAgreementDialog } from "@/components/customer-portal/work-agreement/AcceptWorkAgreementDialog";
import { RejectWorkAgreementDialog } from "@/components/customer-portal/work-agreement/RejectWorkAgreementDialog";
import { useAcceptWorkAgreementPortal, useDownloadWorkAgreementPortal, useGetWorkAgreementPortal, useRejectWorkAgreementPortal, useRevisionWorkAgreementPortal } from "@/zustand/hooks/useWorkAgreement";
import { FormProvider, useForm } from "react-hook-form";
import { WorkAgreementAcceptReq, WorkAgreementRejectReq, WorkAgreementRevisionReq, WorkAgreementStatusMap } from "@/zustand/types/workAgreementT";
import { appendIfExists } from "@/utils/dataTransform";
import { useReactToPrint } from "react-to-print";

const CustomerPortalWorkAgreementDetail = () => {
  const { id, agreementId } = useParams<{ id: string; agreementId: string }>();

  const methodsAccept = useForm<WorkAgreementAcceptReq>();
  const methodsReject = useForm<WorkAgreementRejectReq>();
  const methodsRevision = useForm<WorkAgreementRevisionReq>();

  const [modal, setModal] = useState({
    revision: false,
    accept: false,
    reject: false,
  });
  const printRef = useRef<HTMLDivElement>(null);

  const getWorkAgreementPortalZ = useGetWorkAgreementPortal(id || "", agreementId || "");
  const acceptWorkAgreementPortalZ = useAcceptWorkAgreementPortal();
  const rejectWorkAgreementPortalZ = useRejectWorkAgreementPortal();
  const revisionWorkAgreementPortalZ = useRevisionWorkAgreementPortal();
  const downloadWorkAgreementPortalZ = useDownloadWorkAgreementPortal();
  const agreement = getWorkAgreementPortalZ.data?.result;

  const handlePrint = useReactToPrint({ contentRef: printRef });

  // if status is accepted,rejected and revised
  const isProcessedAgreement = [WorkAgreementStatusMap.accepted.value, WorkAgreementStatusMap.rejected.value, WorkAgreementStatusMap.revised.value].includes(agreement?.status || WorkAgreementStatusMap.concept.value);

  const handleAcceptModal = () => {
    setModal((prev) => ({ ...prev, accept: true }));
  };

  const handleAccept = (data: WorkAgreementAcceptReq) => {
    const formData = new FormData();
    appendIfExists(formData, "customer_signature", data.customer_signature);

    try {
      acceptWorkAgreementPortalZ.mutateAsync({
        leadId: id || "",
        agreementId: agreementId || "",
        formData
      });
      setModal((prev) => ({ ...prev, accept: false }));
      methodsAccept.reset();
    } catch (error) {
      console.error("Error accepting work agreement:", error);
    };
  }

  const handleReviseModal = () => {
    setModal((prev) => ({ ...prev, revision: true }));
  };

  const handleRevisionSubmit = (data: WorkAgreementRevisionReq) => {
    const formData = new FormData();
    appendIfExists(formData, "revision_note", data.revision_note);

    try {
      revisionWorkAgreementPortalZ.mutateAsync({
        leadId: id || "",
        agreementId: agreementId || "",
        formData
      });
      setModal((prev) => ({ ...prev, revision: false }));
      methodsRevision.reset();
    } catch (error) {
      console.error("Error requesting revision:", error);
    }
  };

  const handleRejectModal = () => {
    setModal((prev) => ({ ...prev, reject: true }));
  };

  const handleReject = (data: WorkAgreementRejectReq) => {
    const formData = new FormData();
    appendIfExists(formData, "reject_reason", data.reject_reason);

    try {
      rejectWorkAgreementPortalZ.mutateAsync({
        leadId: id || "",
        agreementId: agreementId || "",
        formData
      });
      setModal((prev) => ({ ...prev, reject: false }));
      methodsReject.reset();
    } catch (error) {
      console.error("Error rejecting work agreement:", error);
    }
  };

  const handleDownload = (leadId: string, agreementId: string) => {
    downloadWorkAgreementPortalZ
      .mutateAsync({ leadId, agreementId })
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
        a.download = filename || `work_agreement_${agreementId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      })
      .catch((error) => {
        console.error("Error downloading work agreement:", error);
      });
  };

  if (getWorkAgreementPortalZ.isLoading) {
    return <WorkAgreementPortalLoading />;
  }

  if (!agreement) {
    return <WorkAgreementPortalNotFound />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-4xl mx-auto p-4">
        {agreement.status === WorkAgreementStatusMap.rejected.value && (
          <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold mb-1">Reden afwijzing</p>
            <p className="whitespace-pre-wrap">{agreement.reject_reason || "-"}</p>
          </div>
        )}
        <WorkAgreementPortalContent
          agreement={agreement}
          onDownload={handleDownload}
          onPrint={handlePrint}
          printRef={printRef}
        />
      </div>

      {!isProcessedAgreement && (
        <FloatingActions
          onAccept={handleAcceptModal}
          onRequestRevision={handleReviseModal}
          onReject={handleRejectModal}
        />
      )}

      <FormProvider {...methodsRevision}>
        <WorkAgreementRevisionDialog
          open={modal.revision}
          onOpenChange={(value) => setModal((prev) => ({ ...prev, revision: value }))}
          onSubmit={handleRevisionSubmit}
        />
      </FormProvider>

      <FormProvider {...methodsAccept}>
        <AcceptWorkAgreementDialog
          open={modal.accept}
          onOpenChange={(value) => setModal((prev) => ({ ...prev, accept: value }))}
          onSubmit={handleAccept}
        />
      </FormProvider>

      <FormProvider {...methodsReject}>
        <RejectWorkAgreementDialog
          open={modal.reject}
          onOpenChange={(value) => setModal((prev) => ({ ...prev, reject: value }))}
          onSubmit={handleReject}
        />
      </FormProvider>
    </div>
  );
};

export default CustomerPortalWorkAgreementDetail;
