import { Control, FieldValues, useFormContext } from "react-hook-form";
import {
  WorkAgreementReq,
} from "@/zustand/types/workAgreementT";
import { DropZoneAlpha } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { useTranslation } from "react-i18next";
import { AttachmentRes } from "@/zustand/types/attachmentT";

interface WorkAgreementAttachmentsProps {
  defaultAttachments?: AttachmentRes[];
  disabled?: boolean;
}


export const WorkAgreementAttachments: React.FC<WorkAgreementAttachmentsProps> = ({
  defaultAttachments,
  disabled = false,
}) => {
  const { t } = useTranslation();
  const {
    control,
    formState: { errors },
  } = useFormContext<WorkAgreementReq>();

  return (
    <div className="space-y-4">
      <DropZoneAlpha
        label={t("settings.attachment.label.upload")}
        multiple={true}
        rules={{
          name: "attachments",
          control: control as unknown as Control<FieldValues>,
          options: {},
          errors: errors as FieldValues,
        }}
        defaultAttachments={defaultAttachments}
        type={"agreement"}
      />
    </div>
  );
};