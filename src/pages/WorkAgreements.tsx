
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { useDeleteWorkAgreement, useGetWorkAgreements } from "@/zustand/hooks/useWorkAgreement";
import { useState } from "react";
import { ParamGlobal } from "@/zustand/types/apiT";
import { WorkAgreementRes } from "@/zustand/types/workAgreementT";
import { WorkAgreementsHeader } from "@/components/workagreements/WorkAgreementsHeader";
import { WorkAgreementsTable } from "@/components/workagreements/WorkAgreementsTable";

const WorkAgreements = () => {
  const navigate = useNavigate();

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getWorkAgreementsZ = useGetWorkAgreements(params);
  const deleteWorkAgreementZ = useDeleteWorkAgreement();

  const handleShow = (data: WorkAgreementRes) => {
    navigate(`/work-agreements/${data.id}`);
  };

  const handleEdit = (data: WorkAgreementRes) => {
    navigate(`/work-agreements/edit/${data.id}`);
  };

  const handleCreate = () => {
    navigate("/work-agreements/create");
  };

  const handleDelete = async (ids: WorkAgreementRes[]) => {
    const workAgreementIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    await deleteWorkAgreementZ.mutateAsync({
      ids: workAgreementIds,
      force: false
    });
  };

  return (
    <Layout>
      <div className="px-[24px] py-6 space-y-6">
        <WorkAgreementsHeader onCreate={handleCreate} />
        <WorkAgreementsTable
          params={params}
          setParams={setParams}
          onEdit={handleEdit}
          onShow={handleShow}
          onDelete={handleDelete}
          getWorkAgreementsZ={getWorkAgreementsZ}
        />
      </div>
    </Layout >
  );
};

export default WorkAgreements;
