
import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { useCreateLeadMedia, useDeleteLeadMedia, useGetLeadMedia } from "@/zustand/hooks/useLead";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { LeadMediaCategoryMap, LeadMediaReq, LeadMediaType, LeadRes } from "@/zustand/types/leadT";
import { LeadMediaDialog } from "./LeadMediaDialog";
import { FormProvider, useForm } from "react-hook-form";
import { appendIfExists } from "@/utils/dataTransform";
import { MediaList } from "@/components/ui/media-list-preview/media-list";
import Paginate from "@/components/ui/paginate";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface LeadMediaProps {
  lead?: LeadRes;
}


interface ParamMedia extends ParamGlobal {
  category: LeadMediaType;
}

const defaultLeadMedia: LeadMediaReq = {
  category: LeadMediaCategoryMap.photo.value,
  title: "",
  documents: []
}

export const LeadMedia: React.FC<LeadMediaProps> = ({ lead }) => {
  const leadId = lead?.id || "";
  const methods = useForm<LeadMediaReq>(
    { defaultValues: defaultLeadMedia }
  );
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<string>("");

  const [params, setParams] = useState<ParamMedia>({
    ...defaultParams,
    category: LeadMediaCategoryMap.all.value,
  });


  const getLeadMediaZ = useGetLeadMedia(leadId, params);
  const createLeadMediaZ = useCreateLeadMedia();
  const deleteLeadMediaZ = useDeleteLeadMedia();

  const handleUploadMedia = async (data: LeadMediaReq) => {
    const formData = new FormData();
    appendIfExists(formData, "title", data.title);
    appendIfExists(formData, "category", data.category);
    if (data.documents && data.documents.length > 0) {
      data.documents.forEach((file) => {
        formData.append(`documents[]`, file);
      });
    }

    try {
      await createLeadMediaZ.mutateAsync({ id: leadId, formData });
      setIsUploadOpen(false);
      methods.reset(defaultLeadMedia);
    } catch (error) {
      console.error("Error uploading media:", error);
    }
  };

  const handleDeleteMedia = (id: string) => {
    setIsDeleteOpen(true);
    setSelectedMedia(id);
  };

  const handleDestroyMedia = async (id: string) => {
    try {
      await deleteLeadMediaZ.mutateAsync({ leadId, ids: [id] });
      setIsDeleteOpen(false);
      setSelectedMedia("");
    } catch (error) {
      console.error("Error deleting media:", error);
    }
  };

  const handleChangeTabs = (value: string) => {
    setParams((prev) => ({ ...prev, category: value as LeadMediaType, page: 1 }));
  };

  const handlePagination = (params: { page?: number; per_page?: number }) => {
    setParams((prev) => ({
      ...prev,
      page: params.page || prev.page,
      per_page: params.per_page || prev.per_page
    }));
  }


  const media = getLeadMediaZ.data?.result.data || [];
  const {
    current_page,
    last_page,
    total,
    from,
    to,
    per_page,
  } = getLeadMediaZ.data?.result.meta || {
    current_page: 1,
    last_page: 1,
    total: 0,
    from: 0,
    to: 0,
    per_page: 10,
    first_page_url: null,
    last_page_url: null,
    next_page_url: null,
    prev_page_url: null
  };

  return (
    <Card className="mt-6">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Media</CardTitle>
            <CardDescription>Foto's en documenten van deze lead</CardDescription>
          </div>

          <FormProvider {...methods}>
            <LeadMediaDialog
              open={isUploadOpen}
              onOpenChange={setIsUploadOpen}
              onSubmit={handleUploadMedia}
            />
          </FormProvider>
        </div>
      </CardHeader>
      <CardContent>
        <MediaList
          items={media}
          onChangeTabs={handleChangeTabs}
          onDelete={(file) => handleDeleteMedia(file.id)}
        />
        <Paginate
          current_page={current_page}
          last_page={last_page}
          total={total}
          from={from}
          to={to}
          per_page={per_page}
          onParamsChange={handlePagination}
        />

        <ConfirmDialog
          open={isDeleteOpen}
          onCancel={() => setIsDeleteOpen(false)}
          onConfirm={() => handleDestroyMedia(selectedMedia)}
          title="Weet je het zeker?"
          description="Weet je zeker dat je dit bestand wilt verwijderen?"
        />
      </CardContent>
    </Card>
  );
};
