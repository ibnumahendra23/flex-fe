import { ReactNode, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../dialog";
import DocViewer, { DocViewerProps, PDFRenderer, PNGRenderer, DocViewerRenderers, BMPRenderer, HTMLRenderer, ImageProxyRenderer, JPGRenderer, MSDocRenderer, MSGRenderer, TIFFRenderer, TXTRenderer, IDocument } from "react-doc-viewer";
import { cn, formatIsoToDate } from "@/utils/format";
import { Calendar, FileText, Image, Trash2, ViewIcon, } from "lucide-react";
import { Button } from "../button";
import ImageZoom from "react-image-zooom";
import { FileExcelOutlined, FileImageOutlined, FileOutlined, FilePdfOutlined, FileTextOutlined, FileWordOutlined } from "@/components/ui/svg-icons";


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
    image: {
        label: "Afbeelding",
        icon: <FileImageOutlined width={54} height={54} />,
        value: "image"
    },
    pdf: {
        label: "PDF",
        icon: <FilePdfOutlined width={54} height={54} color="red" />,
        value: "pdf"
    },
    word: {
        label: "Word",
        icon: <FileWordOutlined width={54} height={54} color="blue" />,
        value: "word"
    },
    excel: {
        label: "Excel",
        icon: <FileExcelOutlined width={54} height={54} color="green" />,
        value: "excel"
    },
    text: {
        label: "Tekst",
        icon: <FileTextOutlined width={54} height={54} color="green" />,
        value: "text"
    },
    bmp: {
        label: "BMP",
        icon: <FileImageOutlined width={54} height={54} />,
        value: "bmp"
    },
    tiff: {
        label: "TIFF",
        icon: <FileImageOutlined width={54} height={54} />,
        value: "tiff"
    },
    html: {
        label: "HTML",
        icon: <FileTextOutlined width={54} height={54} color="yellow" />,
        value: "html"
    },
    other: {
        label: "Overig",
        icon: <FileOutlined width={54} height={54} />,
        value: "other"
    },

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
    return (
        <div className="aspect-square bg-gray-100 rounded-md overflow-hidden flex flex-col items-center justify-center relative group gap-2">
            {format === 'image' ? (
                <img src={item.url} alt={item.name} className="w-full h-full object-cover group" />)
                : (
                    <div className="flex flex-col items-center gap-2 py-2">
                        <div className="mb-1">{mediaFormatMap[format].icon}</div>
                        <span className="block text-[14px] font-medium break-words">{item.name}</span>
                    </div>
                )}
            <div className="absolute inset-0 p-2 bg-black/40 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="flex flex-col gap-2 items-center text-white">
                    <div className="flex flex-col gap-0 items-center">
                        <p className="text-[16px] font-medium text-center">{item.title}</p>
                        <p className="text-[14px] font-normal text-center">{item.name}</p>
                        <div className="text-[14px] flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span className="text-center">
                                {formatIsoToDate(item.created_at)}
                            </span>
                        </div>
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
}