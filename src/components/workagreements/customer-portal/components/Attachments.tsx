
import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import FileViewer from "@/components/ui/file-viewer/FileViewer";
import { handlePreviewFile } from "@/components/ui/drop-zone-alpha/preview";
import { AttachmentRes, PreviewFileType } from "@/zustand/types/attachmentT";
import { ListUrlItem } from "@/components/ui/drop-zone-alpha/DropZoneAlpha";
import { QuotationAttachmentsRes } from "@/zustand/types/quotationT";

interface AttachmentsProps {
  attachments?: QuotationAttachmentsRes[];
  defaultAttachments?: { name: string; url: string }[];
}

export const Attachments: React.FC<AttachmentsProps> = ({
  attachments = [],
}) => {
  const [previewFile, setPreviewFile] = useState<PreviewFileType | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const openPreview = (file: AttachmentRes) => {
    const p = handlePreviewFile(file);
    setPreviewFile(p);
    setIsPreviewOpen(true);
  };

  return (
    <div className="space-y-6 hidePrintContent">
      {attachments.length > 0 && (
        <Card className="p-4">
          <h3 className="text-sm font-medium text-gray-500 mb-4">Bijlagen</h3>
          <div className="space-y-2">
            <ul className="space-y-2">
              {attachments.map((file) => (
                <li key={file.id}>
                  <ListUrlItem
                    name={file.name}
                    onPreview={() => openPreview(file)}
                    isTemplate={false}
                  />
                </li>
              ))}
            </ul>
          </div>
        </Card>
      )}


      <FileViewer
        documents={previewFile ? [previewFile] : []}
        open={isPreviewOpen}
        onOpen={setIsPreviewOpen}
      />
    </div>
  );
};
