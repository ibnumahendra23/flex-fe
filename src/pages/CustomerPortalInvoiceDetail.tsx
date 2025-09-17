import { useRef } from "react";
import { useParams } from "react-router-dom";

import { InvoicePortalLoading } from "@/components/customer-portal/invoice/InvoicePortalLoading";
import { InvoicePortalNotFound } from "@/components/customer-portal/invoice/InvoicePortalNotFound";
import { InvoicePortalContent } from "@/components/customer-portal/invoice/InvoicePortalContent";
import { useDownloadInvoicePortal, useGetInvoicePortal } from "@/zustand/hooks/useInvoice";
import { useReactToPrint } from "react-to-print";

const CustomerPortalInvoiceDetail = () => {
  const { id, invoiceId } = useParams<{ id: string; invoiceId: string }>();

  const printRef = useRef<HTMLDivElement>(null);

  const getInvoicePortalZ = useGetInvoicePortal(id || "", invoiceId || "");
  const downloadInvoicePortalZ = useDownloadInvoicePortal();
  const invoice = getInvoicePortalZ.data?.result;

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
    </div>
  );
};

export default CustomerPortalInvoiceDetail;

