import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
// import { useGetMyAttachments } from "@/zustand/hooks/useSetting";
// import { defaultParams } from "@/zustand/types/apiT";
import { AttachmentRes, AttachmentType, PreviewFileType } from "@/zustand/types/attachmentT";
import { ListUrlItem } from "../ui/drop-zone-alpha/DropZoneAlpha";
import { useState } from "react";
import FileViewer from "../ui/file-viewer/FileViewer";
import { handlePreviewFile } from "../ui/drop-zone-alpha/preview";

interface AttachmentResDetailProps {
    attachments?: AttachmentRes[];
    type: AttachmentType;
}

export default function AttachmentResDetail({ attachments }: AttachmentResDetailProps) {
    // export default function AttachmentResDetail({ attachments, type }: AttachmentResDetailProps) {
    // const getMyAttachmentsZ = useGetMyAttachments({ ...defaultParams, type });
    const [previewFile, setPreviewFile] = useState<PreviewFileType | null>(null);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    const openPreview = (file: AttachmentRes) => {
        const p = handlePreviewFile(file);
        setPreviewFile(p);
        setIsPreviewOpen(true);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Bijlagen
                </CardTitle>
                <CardDescription>
                    Voeg hier de bijlagen toe die relevant zijn.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {/* {getMyAttachmentsZ.isSuccess && getMyAttachmentsZ.data.result.data.length > 0 && (
                    <ul className="space-y-2">
                        {getMyAttachmentsZ.data.result.data.map((file, key) => (
                            <li key={key}>
                                <ListUrlItem
                                    name={file.name}
                                    onPreview={() => openPreview(file)}
                                    isTemplate={false}
                                />
                            </li>
                        ))}
                    </ul>
                )} */}
                {attachments?.length ? (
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
                ) : (
                    <p className="text-sm text-muted-foreground">Geen bijlagen</p>
                )}
                <FileViewer
                    documents={previewFile ? [previewFile] : []}
                    open={isPreviewOpen}
                    onOpen={setIsPreviewOpen}
                />
            </CardContent>
        </Card>

    )
}