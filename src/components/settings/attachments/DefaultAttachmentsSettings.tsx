import { useState, useEffect } from "react";
import { useForm, FormProvider, Control, FieldValues, FieldErrors } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropZoneAlpha } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";

import { useCreateMyAttachments, useDeleteMyAttachment, useGetMyAttachments } from "@/zustand/hooks/useSetting";
import { AttachmentReq, AttachmentRes, AttachmentType, AttachmentTypesMap } from "@/zustand/types/attachmentT";
import { ParamGlobal } from "@/zustand/types/apiT";
import { appendIfExists } from "@/utils/dataTransform";

const defaultType: AttachmentType = "agreement";
const defaultAttachment: AttachmentReq = {
  attachments: [],
  type: defaultType,
};

export const DefaultAttachmentsSettings = () => {
  const [params, setParams] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    type: defaultType,
  });

  const getMyAttachmentsZ = useGetMyAttachments(params);
  const createMyAttachmentsZ = useCreateMyAttachments();
  const deleteMyAttachmentsZ = useDeleteMyAttachment();
  
  const defaultAttachments = getMyAttachmentsZ.data?.result?.data || [];
  const methods = useForm<AttachmentReq>({ defaultValues: defaultAttachment });

  // sync active type from tab to form
  useEffect(() => {
    if (params.type) {
      methods.setValue("type", params.type as AttachmentType);
    }
  }, [params.type, methods]);

  const handleTabChange = (value: string) => {
    setParams(prev => ({ ...prev, type: value as AttachmentType }));
  };

  // const handleRemoveAttachment = async (id: string) => {
  //   await deleteMyAttachmentsZ.mutateAsync({ ids: [id], force: false, type: params.type as AttachmentType });
  // };

  const onSubmit = async (data: AttachmentReq) => {
    const formData = new FormData();
    data.attachments.forEach(file => {
      appendIfExists(formData, "attachments[]", file);
    });
    appendIfExists(formData, "type", params.type as AttachmentType);

    try {
      await createMyAttachmentsZ.mutateAsync(formData);
      methods.reset({ ...defaultAttachment, type: params.type as AttachmentType });
    } catch (err) {
      console.error("Error uploading attachments:", err);
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Standaard bijlages</CardTitle>
            <CardDescription>
              Beheer de standaard bijlages die automatisch worden toegevoegd
            </CardDescription>
          </CardHeader>

          <CardContent>
            <Tabs
              defaultValue={defaultType}
              value={params.type}
              onValueChange={handleTabChange}
              className="space-y-4"
            >
              <TabsList>
                {Object.entries(AttachmentTypesMap).map(([key, label]) => (
                  <TabsTrigger key={key} value={key as AttachmentType}>
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>

              {Object.keys(AttachmentTypesMap).map((key) => (
                <AttachmentTabPanel
                  key={key}
                  type={key as AttachmentType}
                  isActive={params.type === key}
                  formMethods={methods}
                  defaultAttachments={defaultAttachments}
                  deleteUploaded={deleteMyAttachmentsZ}
                  isSubmitting={createMyAttachmentsZ.isPending || methods.formState.isSubmitting}
                />
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </form>
    </FormProvider>
  );
};


interface AttachmentTabPanelProps {
  type: AttachmentType;
  isActive: boolean;
  formMethods: ReturnType<typeof useForm<AttachmentReq>>;
  defaultAttachments?: AttachmentRes[];
  deleteUploaded: ReturnType<typeof useDeleteMyAttachment>;
  isSubmitting: boolean;
}

const AttachmentTabPanel: React.FC<AttachmentTabPanelProps> = ({
  type,
  isActive,
  formMethods,
  defaultAttachments,
  deleteUploaded,
  isSubmitting,
}) => {
  if (!isActive) return null;

  return (
    <TabsContent value={type} className="space-y-4">
      <DropZoneAlpha
        label={"Bestanden hierheen slepen of klikken om te uploaden"}
        multiple={true}
        rules={{
          name: "attachments",
          control: formMethods.control,
          options: {
            required: "Minimaal één bestand is vereist",
          },
          errors: formMethods.formState.errors,
        }}
        defaultAttachments={defaultAttachments}
        deleteUploaded={deleteUploaded}
        type={type}
        isTemplate
      />

      <div className="flex justify-end items-center">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Bezig met uploaden..." : "Uploaden"}
        </Button>
      </div>
    </TabsContent>
  );
};