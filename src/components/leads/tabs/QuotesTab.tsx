import { useState } from "react";
import { QuotesTable } from "@/components/quotes/QuotesTable";
import {
  useGetQuotations,
  useDeleteQuotation,
} from "@/zustand/hooks/useQuotation";
import { ParamGlobal } from "@/zustand/types/apiT";
import { QuotationRes } from "@/zustand/types/quotationT";
import { useNavigate, useParams } from "react-router-dom";

export const QuotesTab: React.FC = () => {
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

  const getQuotationsZ = useGetQuotations(params);
  const deleteQuotationZ = useDeleteQuotation();

  const handleEdit = (data: QuotationRes) => {
    navigate(`/quotes/edit/${data.id}`);
  };

  const handleShow = (data: QuotationRes) => {
    navigate(`/quotes/${data.id}`);
  };

  const handleDelete = async (ids: QuotationRes[]) => {
    const quotationIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    await deleteQuotationZ.mutateAsync({
      ids: quotationIds,
      force: false
    });
  };

  return (
    <div className="space-y-6 py-4">
      <QuotesTable
        params={params}
        setParams={setParams}
        onEdit={handleEdit}
        onShow={handleShow}
        onDelete={handleDelete}
        getQuotationsZ={getQuotationsZ}
      />
    </div>
  );
};
