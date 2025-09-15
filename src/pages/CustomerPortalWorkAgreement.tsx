import { useState, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { formatEuro, formatIsoToDate } from "@/utils/format";
import { WorkAgreementRes, WorkAgreementStatusMap } from "@/zustand/types/workAgreementT";
import { useGetWorkAgreementsPortal } from "@/zustand/hooks/useWorkAgreement";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import WorkAgreementStatusBadge from "@/components/workagreements/WorkAgreementStatusBadge";

const CustomerPortalWorkAgreement = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getWorkAgreementsPortalZ = useGetWorkAgreementsPortal(id || "", params);

  const data = getWorkAgreementsPortalZ.data?.result.data ?? [];
  const meta = getWorkAgreementsPortalZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<WorkAgreementRes>[]>(() => [
    { accessorKey: "agreement_number", header: "Nummer", cell: info => info.getValue() },
    {
      accessorKey: "leads",
      header: "Klant",
      cell: info => {
        const leads = info.row.original.leads;
        if (Array.isArray(leads) && leads.length > 0) {
          return (
            <div className="flex flex-col">
              {leads.map(lead => (
                <span key={lead.id} className="text-sm text-gray-700">
                  {lead.name} ({lead.email})
                </span>
              ))}
            </div>
          )
        }
        return "-";
      }
    },
    {
      accessorKey: "start_date",
      header: "Datum",
      cell: info => formatIsoToDate(info.getValue() as string)
    },
    { accessorKey: "amount", header: "Bedrag", cell: info => formatEuro(info.getValue() as string) },
    {
      accessorKey: "status", header: "Status", cell: info =>
      (
        <WorkAgreementStatusBadge
          status={info.row.original.status}
        />
      )
    },
  ], []);


  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams(prev => ({ ...prev, ...changed })),
    [setParams]
  );

  const statusFilterOptions = Object.entries(WorkAgreementStatusMap).map(
    ([value, { label }]) => ({ value, label })
  );

  const onShow = (data: WorkAgreementRes) => {
    navigate(`/portal/${id}/work-agreements/${data.id}`);
  }

  return (
    <TableTanstack
      columns={columns}
      data={data}
      meta={meta}
      isLoading={getWorkAgreementsPortalZ.isLoading}
      params={params}
      onParamsChange={handleParamsChange}
      onShow={onShow}
      permission={{
        edit: (data) => WorkAgreementStatusMap.concept.value === data.status,
        delete: (data) => WorkAgreementStatusMap.concept.value === data.status,
      }}
      filterOptions={{
        status: {
          label: "Status",
          type: FilterType.SELECT,
          options: statusFilterOptions,
        },
        planned_start_date: {
          placeholder: "Datum Start Planning",
          type: FilterType.DATE
        }
      }}
    />
  );
};

export default CustomerPortalWorkAgreement;
