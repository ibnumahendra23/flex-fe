import { ReactNode, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../dialog";
import DocViewer, { DocViewerProps, PDFRenderer, PNGRenderer, DocViewerRenderers, BMPRenderer, HTMLRenderer, ImageProxyRenderer, JPGRenderer, MSDocRenderer, MSGRenderer, TIFFRenderer, TXTRenderer, IDocument } from "react-doc-viewer";
import { cn, formatIsoToDate } from "@/utils/format";
import { Calendar, FileText, Image, Trash2, ViewIcon } from "lucide-react";
import { Button } from "../button";
import ImageZoom from "react-image-zooom";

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
                        {item?.name}
                    </DialogTitle>
                </DialogHeader>
                <div className={cn("flex flex-col items-center justify-center", containerClassName)}>
                    {format === mediaFormatMap.image.value ? (
                        <div className="overflow-scroll w-full h-full">
                            <ImageZoom
                                src={item?.url || ""}
                                alt="A image to apply the ImageZoom plugin"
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
    pdf: { label: "PDF", icon: <FileText className="w-4 h-4" />, value: "pdf" },
    word: { label: "Word", icon: <FileText className="w-4 h-4" />, value: "word" },
    excel: { label: "Excel", icon: <FileText className="w-4 h-4" />, value: "excel" },
    text: { label: "Tekst", icon: <FileText className="w-4 h-4" />, value: "text" },
    bmp: { label: "BMP", icon: <FileText className="w-4 h-4" />, value: "bmp" },
    tiff: { label: "TIFF", icon: <FileText className="w-4 h-4" />, value: "tiff" },
    html: { label: "HTML", icon: <FileText className="w-4 h-4" />, value: "html" },
    other: { label: "Overig", icon: <FileText className="w-4 h-4" />, value: "other" },
};

export function MediaList({ items, onChangeTabs }: MediaListProps) {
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
                    {/* <TabsTrigger value="all">Alle Media</TabsTrigger> */}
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
                            {items.map((item, index) => (
                                <div key={index} className="relative group">
                                    <RenderMedia item={item} handleOpenPreview={handleOpenPreview} />
                                </div>
                            ))}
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

const RenderMedia = ({ item, handleOpenPreview }:
    {
        item: MediaRes,
        handleOpenPreview: (file: MediaRes) => void
    }): ReactNode => {
    const format = handleFormatMedia(item.url);
    switch (format) {
        case 'image':
            return (
                <div className="aspect-square bg-gray-100 rounded-md overflow-hidden">
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover group" />
                    <div className="absolute inset-0 p-2 bg-black/40 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="flex flex-col gap-2 items-center">
                            <p className="text-white text-sm font-medium">{item.name}</p>
                            <p className="text-white text-xs flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {formatIsoToDate(item.created_at)}
                            </p>

                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                // onClick={() => handleDelete(photo.id)}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => handleOpenPreview(item)}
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
                <div className="flex items-center justify-between bg-muted rounded-md p-2 text-sm shadow-sm">
                    <div className="flex items-center gap-2 overflow-hidden">
                        <div className="flex items-center justify-center w-8 h-8 bg-gray-200 rounded-md">
                            {mediaFormatMap[format].icon}
                        </div>
                        <span className="truncate max-w-[200px] sm:max-w-[400px] md:max-w-[600px] lg:max-w-[1000px] text-ellipsis text-blue-600 hover:text-blue-800 cursor-pointer"
                            onClick={() => handleOpenPreview(item)}
                            role="button"
                            tabIndex={0}
                        >
                            {item.name}
                        </span>
                    </div>

                    {/* {isTemplate &&
                        <button type="button" onClick={onRemove} className="text-red-500 hover:text-red-700">
                            <X className="w-4 h-4" />
                        </button>
                    } */}
                </div>
            );
        default:
            return <div className="w-full h-full flex items-center justify-center bg-muted">Unsupported Format</div>;
    }
}