
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, PlusCircle } from "lucide-react";
import { formatEuro } from "@/utils/format";
import { ProjectEmployeeReq, ProjectEmployeeRes } from "@/zustand/types/projectT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { useCreateProjectEmployee, useDeleteProjectEmployees, useGetProjectEmployees } from "@/zustand/hooks/useProject";
import { ParamGlobal } from "@/zustand/types/apiT";
import { FormProvider, useForm } from "react-hook-form";
import { EmployeeDialog } from "./EmployeeDialog";

interface ProjectPersonnelTabProps {
  projectId: string;
}

export const ProjectPersonnelTab: React.FC<ProjectPersonnelTabProps> = ({ projectId }) => {
  const [isEmployeeDialogOpen, setIsEmployeeDialogOpen] = useState<boolean>(false);

  const formProjectEmployee = useForm<ProjectEmployeeReq>({
    defaultValues: {
      staffs: []
    }
  });

  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const getProjectEmployeesZ = useGetProjectEmployees(projectId, params);
  const deleteProjectEmployeeZ = useDeleteProjectEmployees(projectId);
  const createProjectEmployeeZ = useCreateProjectEmployee(projectId);

  const columns = useMemo<CustomColumnDef<ProjectEmployeeRes>[]>(() => [
    {
      accessorKey: "name",
      header: "Naam",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-xs text-muted-foreground">{row.original.email}</span>
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Telefoon",
      cell: ({ row }) => row.original.phone ?? "-",
    },
    {
      accessorKey: "role",
      header: "Rol",
      cell: ({ row }) => row.original.role ?? "-",
    },
    {
      accessorKey: "day_rate",
      header: "Dag tarief",
      cell: ({ row }) => formatEuro(row.original.day_rate),
    },
    {
      accessorKey: "workdays",
      header: "Werkdagen",
      cell: ({ row }) => row.original.workdays?.length ?? 0,
    },
  ], []);

  const data = getProjectEmployeesZ.data?.result.data || [];
  const meta = getProjectEmployeesZ.data?.result.meta;

  /**
   * Handles changes to the table parameters such as pagination, sorting, and filtering.
   * 
   * @param changed - Partial object containing the parameters that have changed.
   * This function merges the new parameters with the existing ones in the state.
   */
  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams(prev => ({ ...prev, ...changed })),
    [setParams]
  );

  const handleStoreEmployee = async (data: ProjectEmployeeReq) => {
    await createProjectEmployeeZ.mutateAsync({
      staffs: data.staffs.map((user) =>
        typeof user === "string" ? user : user.value
      ),
    });
  }

  const handleCreateEmployee = () => {
    setIsEmployeeDialogOpen(true);
  }

  const handleDelete = (ids: ProjectEmployeeRes[]) => {
    deleteProjectEmployeeZ.mutate({ employeeIds: ids.map(emp => emp.id) });
  };

  useEffect(() => {
    if (createProjectEmployeeZ.isSuccess) {
      formProjectEmployee.reset({ staffs: [] });
      setIsEmployeeDialogOpen(false);
    }
  }, [createProjectEmployeeZ.isSuccess, formProjectEmployee]);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          Personeel
          <span className="ml-2 text-muted-foreground">
            {/* Totaal: {formatCurrency(totalPersonnelCost)} */}
          </span>
        </h2>
        <Button onClick={handleCreateEmployee} >
          <PlusCircle className="mr-2 h-4 w-4" />
          Personeel toevoegen
        </Button>
      </div>

      <TableTanstack
        columns={columns}
        data={data}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        onDelete={handleDelete}
        isLoading={getProjectEmployeesZ.isLoading}
        isLoadingAction={deleteProjectEmployeeZ.isPending}
      />

      <FormProvider {...formProjectEmployee}>
        <EmployeeDialog
          open={isEmployeeDialogOpen}
          onOpenChange={setIsEmployeeDialogOpen}
          handleStore={formProjectEmployee.handleSubmit(handleStoreEmployee)}
        />
      </FormProvider>
    </div>
  )
};
