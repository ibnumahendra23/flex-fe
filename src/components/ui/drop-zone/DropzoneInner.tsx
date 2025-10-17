// NOTE: annotations in English, UI text in Dutch
import React, { forwardRef, useEffect, useMemo, useState } from "react"
import { useDropzone, Accept, FileRejection } from "react-dropzone"
import { UploadCloud } from "lucide-react"
import { cn } from "@/utils/format"

interface DropzoneInnerProps {
    value?: File | File[]
    onChange: (value: File | File[]) => void
    previewUrl?: string
    accept?: string | Accept
    maxFiles?: number
    maxSize?: number // in bytes
    disabled?: boolean
    multiple?: boolean
    text?: string
    dropText?: string
    icon?: React.ReactNode
    className?: string
    onDrop?: (files: File[] | File) => void
    isCircle?: boolean
    errorMessage?: string
    videoControls?: boolean
    showInnerError?: boolean
}

const DropzoneInner = forwardRef<HTMLInputElement, DropzoneInnerProps>(
    (
        {
            value,
            previewUrl,
            onChange,
            accept = "image/*",
            maxFiles = 5,
            maxSize = 2 * 1024 * 1024,
            disabled = false,
            multiple = false,
            text = "Sleep hierheen of klik om te uploaden",
            dropText = "Laat los om te uploaden",
            icon = <UploadCloud className="w-6 h-6 text-blue-600" />,
            className,
            onDrop,
            isCircle = false,
            errorMessage,
            videoControls = true,
            showInnerError = true,
        },
        _ref
    ) => {
        // --- local error state (shown when files are rejected) -----------------
        const [localError, setLocalError] = useState<string | undefined>(undefined)

        // --- helpers -----------------------------------------------------------
        const firstFile = useMemo(() => {
            if (value instanceof File) return value
            if (Array.isArray(value) && value[0] instanceof File) return value[0]
            return undefined
        }, [value])

        const previewType: "image" | "video" | "none" = useMemo(() => {
            const mime = firstFile?.type
            if (mime?.startsWith("image/")) return "image"
            if (mime?.startsWith("video/")) return "video"
            if (!firstFile && previewUrl) {
                const lower = previewUrl.toLowerCase()
                if (/\.(mp4|webm|ogg|mov)$/.test(lower)) return "video"
                if (/\.(png|jpg|jpeg|gif|webp|avif|bmp|svg)$/.test(lower)) return "image"
            }
            return previewUrl ? "image" : "none"
        }, [firstFile, previewUrl])

        const objectUrl = useMemo(() => {
            if (!firstFile) return undefined
            try {
                return URL.createObjectURL(firstFile)
            } catch {
                return undefined
            }
        }, [firstFile])

        useEffect(() => {
            return () => {
                if (objectUrl && objectUrl.startsWith("blob:")) {
                    try { URL.revokeObjectURL(objectUrl) } catch {
                        console.error("Failed to revoke object URL:", objectUrl)
                    }
                }
            }
        }, [objectUrl])

        const resolvedPreview = objectUrl ?? previewUrl

        // Normalize accept (allow comma-separated string)
        const acceptNormalized: Accept | undefined =
            typeof accept === "string"
                ? accept.split(",").map(s => s.trim()).reduce<Accept>((acc, key) => {
                    if (key) acc[key] = []
                    return acc
                }, {})
                : accept

        // --- rejection -> message (Dutch UI) -----------------------------------
        const formatBytes = (n: number) => {
            if (n < 1024) return `${n} B`
            if (n < 1024 ** 2) return `${(n / 1024).toFixed(1)} KB`
            if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`
            return `${(n / 1024 ** 3).toFixed(1)} GB`
        }

        const rejectionToMessage = (rejections: FileRejection[]): string => {
            // Show first rejection succinctly; you can expand if needed
            const r = rejections[0]
            if (!r) return "Upload mislukt."
            const codes = new Set(r.errors.map(e => e.code))

            if (codes.has("too-many-files")) {
                return `Te veel bestanden. Maximaal ${maxFiles}.`
            }
            if (codes.has("file-too-large")) {
                return `Bestand is te groot. Maximaal ${formatBytes(maxSize)}.`
            }
            if (codes.has("file-too-small")) {
                return `Bestand is te klein.`
            }
            if (codes.has("file-invalid-type")) {
                return `Ongeldig bestandstype.`
            }
            // Fallback generic
            return r.errors[0]?.message || "Upload mislukt."
        }

        // --- dropzone ----------------------------------------------------------
        const handleDrop = (acceptedFiles: File[], fileRejections: FileRejection[]) => {
            if (fileRejections.length) {
                setLocalError(rejectionToMessage(fileRejections))
                return
            }
            setLocalError(undefined) // clear error on success
            const result = multiple ? acceptedFiles : acceptedFiles[0]
            onChange(result)
            onDrop?.(result)
        }

        const { getRootProps, getInputProps, isDragActive } = useDropzone({
            onDrop: handleDrop, // <-- get rejections through 2nd arg
            accept: acceptNormalized,
            multiple,
            maxFiles,
            maxSize,
            disabled,
        })

        // --- styles ------------------------------------------------------------
        const baseClasses =
            "flex min-h-48 flex-col items-center justify-center border-2 border-dashed border-blue-400 bg-blue-50 hover:bg-blue-100 hover:border-dotted transition cursor-pointer text-center"
        const shapeClasses = isCircle ? "rounded-full w-32 h-32" : "rounded-md"

        const errorToShow = errorMessage ?? localError

        return (
            <div>
                <div
                    {...getRootProps()}
                    className={cn(baseClasses, isDragActive && "bg-blue-100", shapeClasses, className)}
                >
                    <input {...getInputProps()} />

                    {previewType === "image" && resolvedPreview ? (
                        <img
                            src={resolvedPreview}
                            alt="Afbeelding voorbeeld"
                            className={cn(
                                "block",
                                isCircle ? "w-32 h-32 rounded-full object-cover" : "w-full h-48 rounded-md object-contain"
                            )}
                            draggable={false}
                            onLoad={() => {
                                if (objectUrl && objectUrl.startsWith("blob:")) {
                                    setTimeout(() => {
                                        try { URL.revokeObjectURL(objectUrl) } catch {
                                            console.error("Failed to revoke object URL:", objectUrl)
                                        }
                                    }, 0)
                                }
                            }}
                        />
                    ) : previewType === "video" && resolvedPreview ? (
                        <div className={cn("w-full", isCircle ? "h-32" : "h-48", "flex items-center")}>
                            <video
                                src={resolvedPreview}
                                muted
                                playsInline
                                controls={videoControls}
                                className={cn(
                                    "mx-auto block max-h-full",
                                    isCircle ? "rounded-full w-32 h-32 object-cover" : "rounded-md w-full object-cover"
                                )}
                                aria-label="Video voorbeeld"
                                onLoadedData={() => {
                                    if (objectUrl && objectUrl.startsWith("blob:")) {
                                        setTimeout(() => {
                                            try { URL.revokeObjectURL(objectUrl) } catch {
                                                console.error("Failed to revoke object URL:", objectUrl)
                                            }
                                        }, 0)
                                    }
                                }}
                            />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center">
                            {icon}
                            <p className="mt-2 text-sm text-muted-foreground">
                                {isDragActive ? dropText : text}
                            </p>
                        </div>
                    )}
                </div>

                {/* error area below the dropzone for clarity */}
                {showInnerError !== false && (errorToShow) && (
                    <div className="text-red-500 text-sm mt-2">{errorToShow}</div>
                )}
            </div>
        )
    }
)

DropzoneInner.displayName = "DropzoneInner"
export default DropzoneInner