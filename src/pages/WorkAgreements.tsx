
import { useNavigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { useDeleteWorkAgreement, useGetWorkAgreements } from "@/zustand/hooks/useWorkAgreement";
import { useState } from "react";
import { ParamGlobal } from "@/zustand/types/apiT";
import { WorkAgreementRes } from "@/zustand/types/workAgreementT";
import { WorkAgreementsHeader } from "@/components/workagreements/WorkAgreementsHeader";
import { WorkAgreementsTable } from "@/components/workagreements/WorkAgreementsTable";
import { usePermission } from "@/hooks/usePermission";

const WorkAgreements = () => {
  const navigate = useNavigate();
  const { can } = usePermission();

  const canCreate = can(["sale", "workagreement"], "create");
  const canUpdate = can(["sale", "workagreement"], "update");
  const canDelete = can(["sale", "workagreement"], "delete");
  const canRead = can(["sale", "workagreement"], "read");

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
    if (!canRead) return;
    navigate(`/work-agreements/${data.id}`);
  };

  const handleEdit = (data: WorkAgreementRes) => {
    if (!canUpdate) return;
    navigate(`/work-agreements/edit/${data.id}`);
  };

  const handleCreate = () => {
    if (!canCreate) return;
    navigate("/work-agreements/create");
  };

  const handleDelete = async (ids: WorkAgreementRes[]) => {
    if (!canDelete) throw new Error("Insufficient permission to delete work agreement");
    const workAgreementIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    await deleteWorkAgreementZ.mutateAsync({
      ids: workAgreementIds,
      force: false
    });
  };

  return (
    <Layout>
      <WorkAgreementsHeader onCreate={handleCreate} canCreate={canCreate} />
      <WorkAgreementsTable
        params={params}
        setParams={setParams}
        onEdit={canUpdate ? handleEdit : undefined}
        onShow={canRead ? handleShow : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        canEdit={canUpdate}
        canDelete={canDelete}
        canShow={canRead}
        getWorkAgreementsZ={getWorkAgreementsZ}
      />
    </Layout>
  );
};

export default WorkAgreements;
