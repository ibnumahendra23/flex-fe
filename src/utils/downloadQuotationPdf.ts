import { downloadQuotationPortalService } from "@/zustand/services/quotationService";

export const downloadQuotationPdf = async (leadId?: string, quoteId?: string) => {
  if (!leadId || !quoteId) {
    throw new Error("Offerte mist een gekoppelde lead of id.");
  }

  const { blob, filename } = await downloadQuotationPortalService(leadId, quoteId);

  if (blob.type && blob.type.indexOf("pdf") === -1) {
    const txt = await blob.text();
    throw new Error(txt || "Bestand kon niet worden gedownload.");
  }

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || `quotation_${quoteId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
};
