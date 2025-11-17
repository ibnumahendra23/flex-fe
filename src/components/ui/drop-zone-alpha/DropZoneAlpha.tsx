import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Accept, FileRejection, useDropzone } from "react-dropzone";
import { useController, Control, FieldValues, Path, useFormContext, RegisterOptions, FieldErrors } from "react-hook-form";
import {
    FileText,
    Image,
    Video,
    Music2,
    FileArchive,
    FileType,
    X,
} from "lucide-react";
import { cn, formatBytes } from "@/utils/format";
import FileViewer from "../file-viewer/FileViewer";
import { UseQueryResult } from "@tanstack/react-query";
import { ApiError, ApiSuccessPaginated } from "@/zustand/types/apiT";
import { AttachmentRes, AttachmentType } from "@/zustand/types/attachmentT";
import { ConfirmDialog } from "../confirm-dialog";
import { useDeleteMyAttachment } from "@/zustand/hooks/useSetting";
import { handlePreviewFile } from "./preview";
import { errorHandlerDropzone } from "@/utils/errorHandler";

interface ListFileItemProps {
    file: File;
    is_default?: boolean;
    onRemove?: () => void;
    onPreview?: () => void;
}

interface ListUrlItemProps {
    name: string;
    onRemove?: () => void;
    onPreview?: () => void;
    isTemplate: boolean;
}

interface PreviewFileType {
    uri: string;
    fileType?: string;
};

const getIconByType = (filename: string) => {
    switch (true) {
        case filename.endsWith(".jpg") || filename.endsWith(".jpeg") || filename.endsWith(".png") || filename.endsWith(".gif"):
            return <Image className="text-muted-foreground w-5 h-5" />;
        case filename.endsWith(".mp4") || filename.endsWith(".avi") || filename.endsWith(".mov"):
            return <Video className="text-muted-foreground w-5 h-5" />;
        case filename.endsWith(".mp3") || filename.endsWith(".wav"):
            return <Music2 className="text-muted-foreground w-5 h-5" />;
        case filename.endsWith(".zip") || filename.endsWith(".rar"):
            return <FileArchive className="text-muted-foreground w-5 h-5" />;
        case filename.endsWith(".pdf"):
            return <FileText className="text-muted-foreground w-5 h-5" />;
        default:
            return <FileType className="text-muted-foreground w-5 h-5" />;
    }
};


export const ListFileItem: React.FC<ListFileItemProps> = ({ file, is_default, onRemove, onPreview }) => {
    return (
        <div className="flex items-center justify-between bg-muted rounded-md p-2 text-sm shadow-sm">
            <div className="flex items-center gap-2 overflow-hidden">
                {getIconByType(file.name)}
                <span className={`truncate max-w-[200px] sm:max-w-[400px] md:max-w-[600px] lg:max-w-[1000px] text-ellipsis ${file instanceof Blob && "name" in file ? "text-muted-foreground" : "text-blue-600 hover:text-blue-800 cursor-pointer"}`}
                    onClick={() => {
                        if (file instanceof Blob && "name" in file) {
                            return;
                        }
                        if (onPreview) onPreview();
                    }}
                    role={file instanceof Blob && "name" in file ? undefined : "button"}
                    tabIndex={0}
                >
                    {file.name}
                </span>
                {file.size > 0 &&
                    <span className="text-muted-foreground text-xs">{formatBytes(file.size)}</span>
                }
            </div>

            {!is_default && onRemove &&
                <button type="button" onClick={onRemove} className="text-red-500 hover:text-red-700">
                    <X className="w-4 h-4" />
                </button>
            }
        </div>
    );
};

export const ListUrlItem: React.FC<ListUrlItemProps> = ({ name, onRemove, onPreview, isTemplate }) => {
    return (
        <div className="flex items-center justify-between bg-muted rounded-md p-2 text-sm shadow-sm">
            <div className="flex items-center gap-2 overflow-hidden">
                {getIconByType(name)}
                <span className="truncate max-w-[200px] sm:max-w-[400px] md:max-w-[600px] lg:max-w-[1000px] text-ellipsis text-blue-600 hover:text-blue-800 cursor-pointer"
                    onClick={onPreview}
                    role="button"
                    tabIndex={0}
                >
                    {name}
                </span>
            </div>

            {isTemplate &&
                <button type="button" onClick={onRemove} className="text-red-500 hover:text-red-700">
                    <X className="w-4 h-4" />
                </button>
            }
        </div>
    );
};


interface DropZoneAlphaProps<T extends FieldValues = FieldValues> {
    rules?: {
        name: Path<T>;
        control: Control<T>;
        options?: RegisterOptions<T>;
        errors: FieldErrors<T>;
    };
    label?: string;
    helperText?: string;
    accept?: Accept | undefined;
    maxFiles?: number;
    maxSize?: number;
    multiple?: boolean;
    className?: string;
    disabled?: boolean;
    buttonUpload?: JSX.Element;
    defaultAttachments?: AttachmentRes[];
    deleteUploaded?: ReturnType<typeof useDeleteMyAttachment>;
    type: AttachmentType;
    isTemplate?: boolean;
};

const defaultAccept: Accept = {
    "image/*": [".jpg", ".jpeg", ".png", ".webp"],
    "application/pdf": [".pdf"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    "application/vnd.ms-excel": [".xls", ".xlsx"],
    "text/plain": [".txt"],
};

export const DropZoneAlpha = <T extends FieldValues>({
    rules,
    label,
    accept = defaultAccept,
    maxFiles,
    maxSize = 2 * 1024 * 1024,
    multiple = true,
    className,
    disabled = false,
    buttonUpload,
    defaultAttachments,
    deleteUploaded,
    type,
    isTemplate = false,
}: DropZoneAlphaProps<T>) => {
    const { trigger, clearErrors } = useFormContext();
    const [previewFiles, setPreviewFiles] = useState<PreviewFileType | null>(null);
    const [isPreview, setIsPreview] = useState(false);
    const [modal, setModal] = useState({
        delete: false,
    });
    const [selectedFile, setSelectedFile] = useState<string | null>(null);

    const {
        field: { value = [], onChange, ...rest },
        fieldState,
    } = useController({
        name: rules?.name as Path<T>,
        control: rules?.control,
        rules: rules?.options,
    });
    const fieldError = fieldState.error;
    const currentFiles = useMemo<(File & { is_default?: boolean })[]>(
        () => (Array.isArray(value) ? value : []),
        [value]
    );
    const defaultAttachmentCount = defaultAttachments?.length ?? 0;
    const hasMaxLimit = typeof maxFiles === "number" && maxFiles > 0;
    const remainingSlots = hasMaxLimit ? Math.max(maxFiles - defaultAttachmentCount - currentFiles.length, 0) : Infinity;
    const isMaxReached = hasMaxLimit && remainingSlots <= 0;
    const dropzoneMaxFiles = hasMaxLimit ? Math.max(remainingSlots, 0) : undefined;

    const removeFile = (index: number) => {
        const newFiles = [...currentFiles];
        newFiles.splice(index, 1);
        onChange(newFiles);
        trigger(rules?.name as Path<T>);
    };

    // get allowed file types from accept prop and format, like jpg, png, pdf
    const allowedFileTypes = useMemo(() => {
        if (!accept) return "";
        return Object.keys(accept)
            .map((key) => {
                const types = accept[key];
                if (Array.isArray(types)) {
                    return types.map((type) => type.replace(/^\./, "")).join(", ");
                }
                return key.replace(/^\./, "");
            })
            .join(", ");
    }, [accept]);

    const maxFilesText = useMemo(() => {
        if (!hasMaxLimit) return " ";
        if (maxFiles === 1) return remainingSlots === 0 ? "Maximaal 1 bestand bereikt" : "Maximaal 1 bestand";
        return `Maximaal ${maxFiles} bestanden (${remainingSlots} beschikbaar)`;
    }, [hasMaxLimit, maxFiles, remainingSlots]);

    const maxSizeText = useMemo(() => {
        return `Maximale grootte: ${formatBytes(maxSize)} per bestand`;
    }, [maxSize]);

    const clearDropErrors = useCallback(() => {
        if (rules?.name) {
            clearErrors?.(rules.name as Path<T>);
        }
    }, [clearErrors, rules?.name]);

    const assignDropErrors = useCallback(
        (messages: string[]) => {
            if (!rules?.name || !rules.control?.setError) return;
            const uniqueMessages = Array.from(new Set(messages));
            rules.control.setError(rules.name, {
                type: "manual",
                message: uniqueMessages.length === 1 ? uniqueMessages[0] : uniqueMessages,
                types: Object.fromEntries(uniqueMessages.map((msg, index) => [String(index + 1), msg])),
            });
        },
        [rules]
    );
    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (acceptedFiles.length === 0) {
                return;
            }

            clearDropErrors();
            const existing = new Map(currentFiles.map((f: File) => [`${f.name}-${f.size}-${f.lastModified}`, true]));
            const deduped = acceptedFiles.filter((f) => !existing.has(`${f.name}-${f.size}-${f.lastModified}`));
            const availableSlots = hasMaxLimit ? Math.max(maxFiles - defaultAttachmentCount - currentFiles.length, 0) : Infinity;
            if (hasMaxLimit && availableSlots <= 0) {
                return;
            }

            const filesToAdd = (() => {
                if (!multiple) {
                    return availableSlots === 0 ? [] : deduped.slice(0, 1);
                }
                return hasMaxLimit ? deduped.slice(0, availableSlots) : deduped;
            })();

            if (filesToAdd.length === 0) {
                return;
            }

            const newFiles = multiple ? [...currentFiles, ...filesToAdd] : filesToAdd;
            onChange(newFiles);
            if (rules?.name) {
                trigger(rules.name as Path<T>);
            }
        },
        [clearDropErrors, onChange, currentFiles, maxFiles, multiple, trigger, rules, hasMaxLimit, defaultAttachmentCount]
    );


    const onDropRejected = useCallback(
        (rejections: FileRejection[]) => {
            if (rejections.length === 0) {
                clearDropErrors();
                return;
            }

            const messages = rejections.flatMap((rejection) =>
                rejection.errors.map((err) =>
                    errorHandlerDropzone(err.code, {
                        file: rejection.file,
                        maxFiles,
                        maxSize,
                        allowed: allowedFileTypes,
                    })
                )
            );

            if (messages.length > 0) {
                assignDropErrors(messages);
            }
        },
        [allowedFileTypes, assignDropErrors, clearDropErrors, maxFiles, maxSize]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple,
        accept,
        maxFiles: dropzoneMaxFiles,
        maxSize,
        onDropRejected,
        disabled: disabled || isMaxReached,
    });

    const handlePreview = (file: File | AttachmentRes) => {
        const previewFile = handlePreviewFile(file);
        setPreviewFiles(previewFile);
        setIsPreview(true);
    }

    const handleModalRemove = (id: string) => {
        setModal((prev) => ({ ...prev, delete: true }));
        setSelectedFile(id);
    }


    const handleRemove = async () => {
        try {
            await deleteUploaded?.mutateAsync({ ids: [selectedFile ?? ""], force: false, type });
        } catch (e) {
            // optionally surface toast/error
        } finally {
            setModal((p) => ({ ...p, delete: false }));
            setSelectedFile(null);
        }
    };

    useEffect(() => {
        if (deleteUploaded?.isSuccess) {
            setModal((prev) => ({ ...prev, delete: false }));
            setSelectedFile(null);
        }
    }, [deleteUploaded?.isSuccess]);

    return (
        <div className={cn("space-y-2", className)}>
            <div className="flex items-center justify-between">
                {label && <label className="text-sm font-medium">{label}</label>}
                {buttonUpload}
            </div>
            <div
                {...getRootProps()}
                className={cn(
                    "border border-dashed rounded-md p-4 flex items-center justify-center text-muted-foreground cursor-pointer bg-muted/30 hover:bg-muted",
                    isDragActive && "bg-muted",
                    (disabled || isMaxReached) && "opacity-50 cursor-not-allowed"
                )}
            >
                <input  {...rest} {...getInputProps()} />
                <div className="text-center">
                    <p>{isDragActive ? "Sleep de bestanden hierheen…" : "Sleep en zet bestanden hier neer of klik om te bladeren."}</p>

                    {accept && (
                        <p className="text-xs text-muted-foreground mt-1">
                            Toegestane bestandstypen: {allowedFileTypes}
                        </p>
                    )}

                    <p className="text-xs text-muted-foreground mt-1">
                        {maxSizeText} {maxFilesText}
                    </p>
                </div>
            </div>

            {defaultAttachments && defaultAttachments.length > 0 && (
                <div className="space-y-2">
                    {defaultAttachments.map((attachment) => (
                        <ListUrlItem
                            key={attachment.id}
                            name={attachment.name}
                            isTemplate={isTemplate}
                            onPreview={() => {
                                handlePreview(attachment);
                            }}
                            onRemove={isTemplate ? () => handleModalRemove(attachment.id) : undefined}
                        />
                    ))}
                </div>
            )}

            {currentFiles.length > 0 && (
                <div className="space-y-2">
                    {currentFiles.map((file: File & { is_default?: boolean }, index: number) => (
                        <ListFileItem key={index} file={file} onRemove={() => removeFile(index)}
                            onPreview={() => {
                                handlePreview(file);
                            }}
                            is_default={file.is_default}
                        />
                    ))}
                </div>
            )}

            {fieldError && (
                Array.isArray(fieldError.message) || fieldError.types ? (
                    <ul className="text-sm text-red-500 list-disc pl-5 space-y-1">
                        {(fieldError.types
                            ? Object.values(fieldError.types as Record<string, string>)
                            : (fieldError.message as unknown as string[])
                        ).map((m, idx) => (
                            <li key={idx}>{m}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-red-500">{String(fieldError.message)}</p>
                )
            )}

            <FileViewer
                documents={previewFiles ? [previewFiles] : []}
                open={isPreview}
                onOpen={setIsPreview}
            />

            <ConfirmDialog
                open={modal.delete}
                onCancel={() => setModal((prev) => ({ ...prev, delete: false }))}
                onConfirm={() => handleRemove()}
                title="Delete Attachment"
                description="Are you sure you want to delete this attachment?"
                loading={deleteUploaded?.isPending}
            />
        </div>
    );
};
