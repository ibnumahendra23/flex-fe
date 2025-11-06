
import { Layout } from "@/components/layout/Layout";
import { InvoicesHeader } from "@/components/invoices/InvoicesHeader";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { ParamGlobal } from "@/zustand/types/apiT";
import { useState } from "react";
import { useDeleteInvoice, useGetInvoices, useGetInvoiceSummary } from "@/zustand/hooks/useInvoice";
import { InvoiceRes } from "@/zustand/types/invoiceT";
import { useNavigate } from "react-router-dom";
import { InvoiceKPIs } from "@/components/invoices/InvoiceKPIs";
import { usePermission } from "@/hooks/usePermission";

const InvoicesMain = () => {
  const navigate = useNavigate();
  const { can } = usePermission();

  const canCreate = can(["sale", "invoice"], "create");
  const canUpdate = can(["sale", "invoice"], "update");
  const canDelete = can(["sale", "invoice"], "delete");
  const canRead = can(["sale", "invoice"], "read");

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getInvoicesZ = useGetInvoices(params);
  const deleteInvoiceZ = useDeleteInvoice();
  const getInvoiceSummaryZ = useGetInvoiceSummary();

  const handleCreate = () => {
    if (!canCreate) return;
    navigate("/invoices/create");
  };

  const handleEdit = (data: InvoiceRes) => {
    if (!canUpdate) return;
    navigate(`/invoices/edit/${data.id}`);
  };

  const handleDelete = async (ids: InvoiceRes[]) => {
    if (!canDelete) throw new Error("Insufficient permission to delete invoice");
    const invoiceIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    await deleteInvoiceZ.mutateAsync({
      ids: invoiceIds,
      force: false
    });
  };

  const handleShow = (data: InvoiceRes) => {
    if (!canRead) return;
    navigate(`/invoices/${data.id}`);
  };


  return (
    <Layout>
      <InvoicesHeader onCreateNewInvoice={handleCreate} canCreate={canCreate} />
      <InvoiceKPIs
        getInvoiceSummaryZ={getInvoiceSummaryZ}
      />

      <InvoiceTable
        params={params}
        setParams={setParams}
        onEdit={canUpdate ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onShow={canRead ? handleShow : undefined}
        canEdit={canUpdate}
        canDelete={canDelete}
        canShow={canRead}
        getInvoicesZ={getInvoicesZ}

      />
      {/* <CreditInvoiceDialog
        open={creditDialogOpen}
        onOpenChange={setCreditDialogOpen}
        selectedInvoice={selectedInvoice}
        onCredit={createCreditInvoice}
      /> */}
    </Layout>
  );
};

export default InvoicesMain;
