import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { QuotesHeader } from "@/components/quotes/QuotesHeader";
import { QuotesTable } from "@/components/quotes/QuotesTable";
import {
  useGetQuotations,
  useDeleteQuotation,
} from "@/zustand/hooks/useQuotation";
import { ParamGlobal } from "@/zustand/types/apiT";
import { QuotationRes } from "@/zustand/types/quotationT";
import { useNavigate } from "react-router-dom";
import { usePermission } from "@/hooks/usePermission";

const Quotations = () => {
  const navigate = useNavigate();
  const { can } = usePermission();

  const canCreate = can(["sale", "quotation"], "create");
  const canUpdate = can(["sale", "quotation"], "update");
  const canDelete = can(["sale", "quotation"], "delete");
  const canRead = can(["sale", "quotation"], "read");

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getQuotationsZ = useGetQuotations(params);
  const deleteQuotationZ = useDeleteQuotation();

  const handleCreate = () => {
    if (!canCreate) return;
    navigate("/quotes/create");
  };

  const handleEdit = (data: QuotationRes) => {
    if (!canUpdate) return;
    navigate(`/quotes/edit/${data.id}`);
  };

  const handleShow = (data: QuotationRes) => {
    if (!canRead) return;
    navigate(`/quotes/${data.id}`);
  };

  const handleDelete = async (ids: QuotationRes[]) => {
    if (!canDelete) throw new Error("Insufficient permission to delete quotation");
    const quotationIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    await deleteQuotationZ.mutateAsync({
      ids: quotationIds,
      force: false
    });
  };

  return (
    <Layout>
      <QuotesHeader
        onNewQuotation={handleCreate}
        canCreate={canCreate}
      />
      <QuotesTable
        params={params}
        setParams={setParams}
        onEdit={canUpdate ? handleEdit : undefined}
        onShow={canRead ? handleShow : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        canEdit={canUpdate}
        canDelete={canDelete}
        canShow={canRead}
        getQuotationsZ={getQuotationsZ}
      />
    </Layout>
  );
};

export default Quotations;
