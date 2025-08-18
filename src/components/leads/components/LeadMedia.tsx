
import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCreateLeadDetailMedia, useGetLeadDetailMedia } from "@/zustand/hooks/useLead";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { leadDetailMediaCategoryMap, LeadDetailMediaReq, LeadDetailMediaType } from "@/zustand/types/leadT";
import { LeadMediaDialog } from "./LeadMediaDialog";
import { FormProvider, useForm } from "react-hook-form";
import { appendIfExists } from "@/utils/dataTransform";
import { Calendar, FileText } from "lucide-react";
import { formatIsoToDate } from "@/utils/format";
import { MediaList } from "@/components/ui/media-list-preview/media-list";
import Paginate from "@/components/ui/paginate";

interface LeadMediaProps {
  leadId: string;
}


interface ParamMedia extends ParamGlobal {
  category: LeadDetailMediaType;
}

const defaultLeadMedia: LeadDetailMediaReq = {
  category: leadDetailMediaCategoryMap.photo.value,
  title: "",
  documents: []
}

const getTypeMedia = (path: string): LeadDetailMediaType => {
  const ext = path.split('.').pop()?.toLowerCase();
  if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) {
    return leadDetailMediaCategoryMap.photo.value;
  } else if (['pdf', 'doc', 'docx'].includes(ext || '')) {
    return leadDetailMediaCategoryMap.document.value;
  } else {
    return leadDetailMediaCategoryMap.inspection.value;
  }
}


export const LeadMedia: React.FC<LeadMediaProps> = ({ leadId }) => {
  const methods = useForm<LeadDetailMediaReq>(
    { defaultValues: defaultLeadMedia }
  );
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [params, setParams] = useState<ParamMedia>({
    ...defaultParams,
    category: leadDetailMediaCategoryMap.photo.value,
  });


  const getLeadDetailMediaZ = useGetLeadDetailMedia(leadId, params);
  const createLeadDetailMediaZ = useCreateLeadDetailMedia();

  const handleUploadMedia = async (data: LeadDetailMediaReq) => {
    const formData = new FormData();
    appendIfExists(formData, "title", data.title);
    appendIfExists(formData, "category", data.category);
    if (data.documents && data.documents.length > 0) {
      data.documents.forEach((file) => {
        formData.append(`documents[]`, file);
      });
    }

    try {
      await createLeadDetailMediaZ.mutate({ id: leadId, formData });
      setIsUploadOpen(false);
      methods.reset(defaultLeadMedia);
    } catch (error) {
      console.error("Error uploading media:", error);
    }
  };

  const handleChangeTabs = (value: string) => {
    setParams((prev) => ({ ...prev, category: value as LeadDetailMediaType, page: 1 }));
  };

  const handlePagination = (params: { page?: number; per_page?: number }) => {
    setParams((prev) => ({
      ...prev,
      page: params.page || prev.page,
      per_page: params.per_page || prev.per_page
    }));
  }

  const media = getLeadDetailMediaZ.data?.result.data || [];
  const {
    current_page,
    last_page,
    total,
    from,
    to,
    per_page,
    first_page_url,
    last_page_url,
    next_page_url,
    prev_page_url
  } = getLeadDetailMediaZ.data?.result.meta || {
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
        {/* <Tabs defaultValue="all" onValueChange={handleChangeTabs} className="space-y-4">
          <TabsList className="grid grid-cols-4 mb-4">
            <TabsTrigger value="all">Alle Media</TabsTrigger>
            {leadDetailMediaCategoryMap && Object.entries(leadDetailMediaCategoryMap).map(([key, value]) => (
              <TabsTrigger key={key} value={value.value}>
                {value.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="mt-0">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {media.map((item, key) => (
                <div key={key} className="relative group">
                  <div className="aspect-square bg-gray-100 rounded-md overflow-hidden">
                    {getTypeMedia(item.url) === leadDetailMediaCategoryMap.photo.value ? (
                      <img
                        src={item.url}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted">
                        <FileText className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="mt-1">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatIsoToDate(item.created_at)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {leadDetailMediaCategoryMap && Object.entries(leadDetailMediaCategoryMap).map(([key, value]) => (
            <TabsContent key={key} value={value.value} className="mt-0">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {media.filter(item => item.category === value.value).map((item, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-square bg-gray-100 rounded-md overflow-hidden">
                      {getTypeMedia(item.url) === leadDetailMediaCategoryMap.photo.value ? (
                        <img
                          src={item.url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted">
                          <FileText className="h-12 w-12 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="mt-1">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatIsoToDate(item.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs> */}

        <MediaList items={media} onChangeTabs={handleChangeTabs} />
        <Paginate
          current_page={current_page}
          last_page={last_page}
          total={total}
          from={from}
          to={to}
          per_page={per_page}
          onParamsChange={handlePagination}
        />
      </CardContent>
    </Card>
  );
};
