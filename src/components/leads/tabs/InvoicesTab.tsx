import { useState } from "react";
import { ParamGlobal } from "@/zustand/types/apiT";
import { useNavigate, useParams } from "react-router-dom";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { InvoiceRes } from "@/zustand/types/invoiceT";
import { useDeleteInvoice, useGetInvoices } from "@/zustand/hooks/useInvoice";

export const InvoicesTab: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
    lead: id,
  });

  const getInvoicesZ = useGetInvoices(params);
  const deleteInvoiceZ = useDeleteInvoice();

  const handleEdit = (data: InvoiceRes) => {
    navigate(`/quotes/edit/${data.id}`);
  };

  const handleShow = (data: InvoiceRes) => {
    navigate(`/quotes/${data.id}`);
  };

  const handleDelete = async (ids: InvoiceRes[]) => {
    const invoiceIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    await deleteInvoiceZ.mutateAsync({
      ids: invoiceIds,
      force: false
    });
  };

  return (
    <div className="space-y-6 py-4">
      <InvoiceTable
        params={params}
        setParams={setParams}
        onEdit={handleEdit}
        onShow={handleShow}
        onDelete={handleDelete}
        getInvoicesZ={getInvoicesZ}
      />
    </div>
  );
};
