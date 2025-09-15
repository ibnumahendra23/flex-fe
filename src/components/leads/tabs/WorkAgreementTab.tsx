import { useState } from "react";
import { ParamGlobal } from "@/zustand/types/apiT";
import { WorkAgreementRes } from "@/zustand/types/workAgreementT";
import { useNavigate, useParams } from "react-router-dom";
import { WorkAgreementsTable } from "@/components/workagreements/WorkAgreementsTable";
import { useDeleteWorkAgreement, useGetWorkAgreements } from "@/zustand/hooks/useWorkAgreement";

export const WorkAgreementTab: React.FC = () => {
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

  const getWorkAgreementsZ = useGetWorkAgreements(params);
  const deleteWorkAgreementZ = useDeleteWorkAgreement();

  const handleEdit = (data: WorkAgreementRes) => {
    navigate(`/work-agreements/edit/${data.id}`);
  };

  const handleShow = (data: WorkAgreementRes) => {
    navigate(`/work-agreements/${data.id}`);
  };

  const handleDelete = async (ids: WorkAgreementRes[]) => {
    const workAgreementIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    await deleteWorkAgreementZ.mutateAsync({
      ids: workAgreementIds,
      force: false
    });
  };

  return (
    <div className="space-y-6 py-4">
      <WorkAgreementsTable
        params={params}
        setParams={setParams}
        onEdit={handleEdit}
        onShow={handleShow}
        onDelete={handleDelete}
        getWorkAgreementsZ={getWorkAgreementsZ}
      />
    </div>
  );
};
