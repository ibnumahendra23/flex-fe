import { ReactNode, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../dialog";
import DocViewer, { DocViewerProps, PDFRenderer, PNGRenderer, DocViewerRenderers, BMPRenderer, HTMLRenderer, ImageProxyRenderer, JPGRenderer, MSDocRenderer, MSGRenderer, TIFFRenderer, TXTRenderer, IDocument } from "react-doc-viewer";
import { cn, formatIsoToDate } from "@/utils/format";
import { Calendar, FileText, Image, Trash2, ViewIcon, } from "lucide-react";
import { Button } from "../button";
import ImageZoom from "react-image-zooom";

import PDFIcon from '@/assets/svg/pdf.svg';


interface MediaPreviewProps extends DocViewerProps {
    containerClassName?: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    item: MediaRes | null;
}

export default function MediaPreview({ open, onOpenChange, containerClassName, item, ...props }: MediaPreviewProps) {
    const format = item && handleFormatMedia(item.url);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 font-medium">
                        {item?.title} - ({item?.name})
                    </DialogTitle>
                </DialogHeader>
                <div className={cn("flex flex-col items-center justify-center", containerClassName)}>
                    {format === mediaFormatMap.image.value ? (
                        <div className="overflow-scroll text-center w-full h-auto">
                            <ImageZoom
                                src={item?.url || ""}
                                alt={item?.name}
                                fullWidth={true}
                            />
                        </div>
                    ) : (
                        <div className="text-center w-full h-full">
                            <DocViewer
                                config={{
                                    header: {
                                        disableHeader: true,
                                        disableFileName: true,
                                        retainURLParams: false,
                                    },
                                }}
                                pluginRenderers={[
                                    ...DocViewerRenderers,
                                    BMPRenderer,
                                    HTMLRenderer,
                                    ImageProxyRenderer,
                                    JPGRenderer,
                                    MSDocRenderer,
                                    MSGRenderer,
                                    PDFRenderer,
                                    PNGRenderer,
                                    TIFFRenderer,
                                    TXTRenderer,
                                ]}
                                className="!bg-white h-[80vh] w-[800px]"
                                {...props}
                            />
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}

interface MediaRes extends IDocument {
    id: string;
    name: string;
    title: string;
    path: string;
    url: string;
    company_id?: string;
    type?: "agreement" | "invoice" | "quotation";
    category?: MediaCategory;
    created_at: string;
    updated_at: string;
}
type MediaCategory = 'all' | 'photo' | 'document' | 'inspection';
type MediaFormat = 'image' | 'pdf' | 'word' | 'excel' | 'text' | 'bmp' | 'tiff' | 'html' | 'other';

interface MediaListProps {
    items: MediaRes[]
    onChangeTabs?: (value: string) => void;
    onDelete: (file: MediaRes) => void;
}

const mediaCategoryMap: Record<MediaCategory, { label: string; value: MediaCategory }> = {
    all: { label: "Alle Media", value: "all" },
    photo: { label: "Foto's", value: "photo" },
    document: { label: "Documenten", value: "document" },
    inspection: { label: "Inspecties", value: "inspection" },
    // job: { label: "Klus", value: "job" },
    // paperwork: { label: "Papierwerk", value: "paperwork" },
    // other: { label: "Overig", value: "other" },
};

const mediaFormatMap: Record<MediaFormat, { label: string; icon: ReactNode, value: MediaFormat }> = {
    image: { label: "Afbeelding", icon: <Image className="w-4 h-4" />, value: "image" },
    pdf: {
        label: "PDF",
        icon: <img src={PDFIcon} alt="PDF Icon" className="w-12 h-12" />,
        value: "pdf"
    },
    word: { label: "Word", icon: <FileText className="w-4 h-4" />, value: "word" },
    excel: { label: "Excel", icon: <FileText className="w-4 h-4" />, value: "excel" },
    text: { label: "Tekst", icon: <FileText className="w-4 h-4" />, value: "text" },
    bmp: { label: "BMP", icon: <FileText className="w-4 h-4" />, value: "bmp" },
    tiff: { label: "TIFF", icon: <FileText className="w-4 h-4" />, value: "tiff" },
    html: { label: "HTML", icon: <FileText className="w-4 h-4" />, value: "html" },
    other: { label: "Overig", icon: <FileText className="w-4 h-4" />, value: "other" },
};

export function MediaList({ items, onChangeTabs, onDelete }: MediaListProps) {
    const [isPreview, setIsPreview] = useState(false);
    const [previewFile, setPreviewFile] = useState<MediaRes | null>(null);
    const [documents, setDocuments] = useState<IDocument[]>([]);

    const handleOpenPreview = (file: MediaRes) => {
        const newFile = {
            ...file,
            uri: file.url,
            // fileData: file,
            // fileType: handleFormatMedia(file.url),
        }
        setPreviewFile(newFile);
        setDocuments([newFile]);
        setIsPreview(true);
    };

    const handleChangeTabs = (value: string) => {
        if (onChangeTabs) {
            onChangeTabs(value);
        }
    };

    return (
        <div className="media-previewer">
            <Tabs defaultValue="all" onValueChange={handleChangeTabs} className="space-y-4">
                <TabsList className="grid grid-cols-4 mb-4">
                    {mediaCategoryMap && Object.entries(mediaCategoryMap).map(([key, value]) => (
                        <TabsTrigger key={key} value={value.value}
                            defaultValue={value.value}
                            className="capitalize"
                        >
                            {value.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
                {mediaCategoryMap && Object.entries(mediaCategoryMap).map(([key, value]) => (
                    <TabsContent key={key} value={value.value} className="mt-0">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {items.length > 0 ? (
                                items.map((item) => (
                                    <div key={item.id ?? `${key}-${item.category}`} className="relative group">
                                        <RenderMedia
                                            item={item}
                                            handleOpenPreview={handleOpenPreview}
                                            handleDelete={onDelete}
                                        />
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-2 md:col-span-4 flex items-center justify-center h-48">
                                    <p className="text-muted-foreground">Geen media gevonden.</p>
                                </div>
                            )}
                        </div>
                    </TabsContent>
                ))}
            </Tabs>

            <MediaPreview
                open={isPreview}
                onOpenChange={setIsPreview}
                containerClassName="!bg-white h-[80vh] w-[800px]"
                item={previewFile}
                documents={documents}
            />
        </div>
    );
}

const handleFormatMedia = (url: string): MediaFormat => {
    const extension = url.split('.').pop()?.toLowerCase();
    switch (extension) {
        case 'jpg':
        case 'jpeg':
        case 'png':
        case 'gif':
        case 'webp':
            return 'image';
        case 'pdf':
            return 'pdf';
        case 'doc':
        case 'docx':
            return 'word';
        case 'xls':
        case 'xlsx':
            return 'excel';
        case 'txt':
            return 'text';
        case 'bmp':
            return 'bmp';
        case 'tiff':
            return 'tiff';
        case 'html':
            return 'html';
        default:
            return 'other';
    }
};

const RenderMedia = ({
    item,
    handleOpenPreview,
    handleDelete
}: {
    item: MediaRes,
    handleOpenPreview: (file: MediaRes) => void
    handleDelete: (file: MediaRes) => void
}): ReactNode => {
    const format = handleFormatMedia(item.url);
    switch (format) {
        case 'image':
            return (
                <div className="aspect-square bg-gray-100 rounded-md overflow-hidden">
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover group" />
                    <div className="absolute inset-0 p-2 bg-black/40 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="flex flex-col gap-2 items-center text-white">
                            <p className="text-sm font-medium text-center">{item.name}</p>
                            <div className="text-xs flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span className="text-center">
                                    {formatIsoToDate(item.created_at)}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => handleDelete(item)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="default"
                                    size="icon"
                                    onClick={() => handleOpenPreview(item)}
                                    className=""
                                >
                                    <ViewIcon className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )
        case 'pdf':
        case 'word':
        case 'excel':
        case 'text':
        case 'bmp':
        case 'tiff':
        case 'html':
            return (
                // <div className="flex items-center justify-between bg-muted rounded-md p-2 text-sm shadow-sm">
                //     <div className="flex items-center gap-2 overflow-hidden">
                //         <div className="flex items-center justify-center w-8 h-8 bg-gray-200 rounded-md">
                //             {mediaFormatMap[format].icon}
                //         </div>
                //         <span className="truncate max-w-[200px] sm:max-w-[400px] md:max-w-[600px] lg:max-w-[1000px] text-ellipsis text-blue-600 hover:text-blue-800 cursor-pointer"
                //             onClick={() => handleOpenPreview(item)}
                //             role="button"
                //             tabIndex={0}
                //         >
                //             {item.name}
                //         </span>
                //     </div>

                //     {isTemplate &&
                //         <button
                //             type="button"
                //             onClick={() => handleDelete(item)}
                //             className="text-red-500 hover:text-red-700">
                //             <X className="w-4 h-4" />
                //         </button>
                //     }
                // </div>

                <div className="aspect-square bg-gray-100 rounded-md overflow-hidden flex flex-col items-center justify-center relative group gap-2">
                    {/* <img src={item.url} alt={item.name} className="w-full h-full object-cover group" /> */}
                    {mediaFormatMap[format].icon}
                    <span className="text-[12px]">
                        {item.name}
                    </span>
                    <div className="absolute inset-0 p-2 bg-black/40 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="flex flex-col gap-2 items-center text-white">
                            <p className="text-sm font-medium text-center">{item.name}</p>
                            <div className="text-xs flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span className="text-center">
                                    {formatIsoToDate(item.created_at)}
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => handleDelete(item)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="default"
                                    size="icon"
                                    onClick={() => handleOpenPreview(item)}
                                    className=""
                                >
                                    <ViewIcon className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        default:
            return <div className="w-full h-full flex items-center justify-center bg-muted">Unsupported Format</div>;
    }
}