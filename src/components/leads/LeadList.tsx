import React, { useEffect, useState } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { useGetLeads, useGetLead, useCreateLead, useUpdateLead, useDeleteLead } from "@/zustand/hooks/useLead";
import { flattenAddressToObject } from "@/utils/dataTransform";
import { LeadActions } from "./LeadActions";
import { LeadTable } from "./LeadTable";
import { CreateLeadDialog } from "./CreateLeadDialog";
import { LeadReq, LeadRes } from "@/zustand/types/leadT";
import { mapApiErrorsToForm } from "@/utils/mapApiErrorsToForm";
import { useNavigate } from "react-router-dom";
import { ParamGlobal } from "@/zustand/types/apiT";
import { Layout } from "../layout/Layout";
import { usePermission } from "@/hooks/usePermission";

const defaultLeadData: LeadReq = {
  name: "",
  email: "",
  phone: "",
  address: {
    street: "",
    postal_code: { label: "", value: "" },
    house_number: "",
    house_number_addition: "",
    city: "",
    province: ""
  },
  source: ""
};

export const LeadList: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });

  const [leadId, setLeadId] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const methods = useForm<LeadReq>({
    defaultValues: defaultLeadData,
  });

  const getLeadsZ = useGetLeads(params);
  const getLeadZ = useGetLead(leadId ?? "");
  const createLeadZ = useCreateLead();
  const updateLeadZ = useUpdateLead();
  const deleteLeadZ = useDeleteLead();
  const { can } = usePermission();

  const canCreate = can("leads", "create");
  const canUpdate = can("leads", "update");
  const canDelete = can("leads", "delete");
  const canRead = can("leads", "read");

  /**
   * Handle create lead
   * 
   * @returns void
   */
  const handleCreate = () => {
    if (!canCreate) return;
    methods.reset(defaultLeadData);
    setLeadId("");
    setIsDialogOpen(true);
  };

  /**
   * Handle store lead
   * 
   * @param data 
   * @returns Promise<void>
   */
  const handleStore = async (data: LeadReq) => {
    if (!canCreate) throw new Error("Insufficient permission to create lead");

    const flattenedAddress = flattenAddressToObject(data.address);
    const leadData: LeadReq = { ...data, address: flattenedAddress };

    try {
      await createLeadZ.mutateAsync(leadData);
      setIsDialogOpen(false);
    } catch (error) {
      throw new Error("Failed to create lead: " + error);
    }
  };

  /**
   * Handle edit lead
   * 
   * @param row 
   * @returns void
   */
  const handleEdit = (data: LeadRes) => {
    if (!canUpdate) return;
    setLeadId(data.id ?? "");
    setIsDialogOpen(true);
  };

  /**
   * Handle update lead
   * 
   * @param data 
   * @returns Promise<void>
   */
  const handleUpdate = async (data: LeadReq) => {
    if (!canUpdate) throw new Error("Insufficient permission to update lead");

    const flattenedAddress = flattenAddressToObject(data.address);
    const leadData: LeadReq = { ...data, address: flattenedAddress };

    try {
      await updateLeadZ.mutateAsync({ id: data.id!, formData: leadData });
      setIsDialogOpen(false);
    } catch (error) {
      throw new Error("Failed to update lead: " + error);
    }
  };

  /**
   * Handle show lead detail
   * 
   * @param row 
   * @returns void
   */
  const handleShow = (data: LeadRes) => {
    if (!canRead) return;
    navigate(`/lead/${data.id}`);
  };

  /**
   * Handle delete lead
   * 
   * @param ids 
   * @returns Promise<void>
   */
  const handleDelete = async (ids: LeadRes[]) => {
    if (!canDelete) throw new Error("Insufficient permission to delete lead");

    const leadIds = ids.map(id => id.id).filter((id): id is string => typeof id === "string");
    try {
      await deleteLeadZ.mutateAsync({
        ids: leadIds,
        force: false
      });
      setLeadId("");
    } catch (error) {
      throw new Error("Failed to delete lead: " + error);
    }
  };

  // Load data lead when dialog is opened
  useEffect(() => {
    if (getLeadZ.isSuccess && leadId && isDialogOpen && getLeadZ.data) {
      const data = getLeadZ.data.result;
      methods.reset({
        ...data,
        address: {
          ...data.address,
          postal_code: typeof data.address.postal_code === "string"
            ? {
              label: data.address.postal_code,
              value: data.address.postal_code,
            }
            : data.address.postal_code,
        },
      });
    }
  }, [getLeadZ.isSuccess, getLeadZ.data, leadId, isDialogOpen, methods]);

  // Reset Form When Dialog Closed
  useEffect(() => {
    if (!isDialogOpen) {
      setLeadId("");
      methods.reset(defaultLeadData);
    }
  }, [isDialogOpen, methods]);

  // Handle error validation create
  useEffect(() => {
    if (createLeadZ.isError) {
      mapApiErrorsToForm(createLeadZ.error.errors, methods.setError);
    }
  }, [createLeadZ.isError, createLeadZ.error, methods.setError]);

  // Handle error validation update
  useEffect(() => {
    if (updateLeadZ.isError) {
      mapApiErrorsToForm(updateLeadZ.error.errors, methods.setError);
    }
  }, [updateLeadZ.isError, updateLeadZ.error, methods.setError]);

  return (
    <Layout>
      <LeadActions onCreateClick={handleCreate} canCreate={canCreate} />
      <LeadTable
        params={params}
        setParams={setParams}
        onEdit={canUpdate ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onShow={canRead ? handleShow : undefined}
        canEdit={canUpdate}
        canDelete={canDelete}
        canShow={canRead}
        getLeadsZ={getLeadsZ}
      />

      <FormProvider {...methods}>
        <CreateLeadDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onSubmit={leadId ? handleUpdate : handleStore}
          leadId={leadId}
          isLoading={leadId ? getLeadZ.isLoading : false}
        />
      </FormProvider>
    </Layout>
  );
};
