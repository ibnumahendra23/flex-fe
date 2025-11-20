import { downloadWorkAgreementPortalService } from "@/zustand/services/workAgreementService";

export const downloadWorkAgreementPdf = async (leadId?: string, agreementId?: string) => {
  if (!leadId || !agreementId) {
    throw new Error("Werkovereenkomst mist een gekoppelde lead of id.");
  }

  const { blob, filename } = await downloadWorkAgreementPortalService(leadId, agreementId);

  if (blob.type && !blob.type.includes("pdf")) {
    const txt = await blob.text();
    throw new Error(txt || "Bestand kon niet worden gedownload.");
  }

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || `work_agreement_${agreementId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
};
