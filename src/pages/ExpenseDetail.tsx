
import { useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";

import { useNavigate } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExpenseStatus, ExpenseStatusEnum, ExpenseStatusMap } from "@/zustand/types/expenseT";
import { useGetExpense, useGetExpenseAttachments, useUpdateExpense, useUploadExpenseAttachment } from "@/zustand/hooks/useExpense";

import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Check, Download, Edit, Eye, ExternalLink, FileText, Trash2, XIcon } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ExpenseRes } from "@/zustand/types/expenseT";
import ExpenseStatusBadge from "@/components/expenses/ExpenseStatusBadge";
import { ExpenseTypeIcon, getTypeLabel } from "@/components/expenses/ExpenseTypeIcon";
import { formatDateToPayload, formatEuro, formatIsoToDate, formatStringToDate } from "@/utils/format";
import { Badge } from "@/components/ui/badge";
import { ReactNode, useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { ApiError, defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { appendIfExists } from "@/utils/dataTransform";
import DocViewer, { DocViewerRenderers, IDocument } from "react-doc-viewer";
import ImageZoom from "react-image-zooom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileExcelOutlined, FileImageOutlined, FileOutlined, FilePdfOutlined, FileTextOutlined, FileWordOutlined } from "@/components/ui/svg-icons";

const placeholderExpense: ExpenseRes = {
  id: "",
  project_id: null,
  project: null,
  company: "",
  due_date: "",
  description: "",
  type: "material",
  amount: 0,
  percentage: 0,
  vat_amount: 0,
  total_amount: 0,
  status: Object.keys(ExpenseStatusMap)[0] as ExpenseRes["status"],
  notes: "",
  receipt_url: null,
  created_at: "",
  updated_at: "",
  tags: [],
  note: ""
};

type ReceiptMediaItem = {
  id: string;
  name: string;
  title: string;
  url: string;
  created_at: string;
  updated_at: string;
  source: "primary" | "attachment";
};

type PendingReceiptUpload = {
  id: string;
  fileName: string;
  preview: string;
  status: "uploading" | "error";
  errorMessage?: string;
};

const ExpenseDetailPage = () => {
  const { id } = useParams<{ id: string }>();

  const [paramsAttachments, setParamsAttachments] = useState<ParamGlobal>(defaultParams);

  const getExpenseZ = useGetExpense(id || "");
  const updateExpenseZ = useUpdateExpense();
  const uploadExpenseAttachmentZ = useUploadExpenseAttachment();
  const getExpenseAttachmentsZ = useGetExpenseAttachments(id || "", paramsAttachments);
  const currentExpense = getExpenseZ.data?.result || placeholderExpense;
  const expenseAttachments = getExpenseAttachmentsZ.data?.result.data ?? [];
  const refetchExpense = getExpenseZ.refetch;
  const refetchExpenseAttachments = getExpenseAttachmentsZ.refetch;

  const receiptItems = useMemo<ReceiptMediaItem[]>(() => {
    const items: ReceiptMediaItem[] = [];
    if (currentExpense.receipt_url) {
      items.push({
        id: `receipt-${currentExpense.id}`,
        name: currentExpense.receipt_url.split("/").pop() ?? "bon",
        title: currentExpense.description || currentExpense.company || "Bon",
        url: currentExpense.receipt_url,
        created_at: currentExpense.created_at,
        updated_at: currentExpense.updated_at,
        source: "primary",
      });
    }

    expenseAttachments.forEach((attachment) => {
      items.push({
        id: attachment.id,
        name: attachment.name,
        title: attachment.name,
        url: attachment.url,
        created_at: attachment.created_at,
        updated_at: attachment.updated_at,
        source: "attachment",
      });
    });

    return items;
  }, [currentExpense, expenseAttachments]);

  type ReceiptMediaFormat = "image" | "pdf" | "word" | "excel" | "text" | "other";

  const formatIconMap: Record<ReceiptMediaFormat, React.ReactNode> = {
    image: <FileImageOutlined width={54} height={54} />,
    pdf: <FilePdfOutlined width={54} height={54} color="red" />,
    word: <FileWordOutlined width={54} height={54} color="blue" />,
    excel: <FileExcelOutlined width={54} height={54} color="green" />,
    text: <FileTextOutlined width={54} height={54} color="gray" />,
    other: <FileOutlined width={54} height={54} />,
  };

  const getReceiptFormat = (url: string): ReceiptMediaFormat => {
    const extension = url.split(".").pop()?.toLowerCase();
    switch (extension) {
      case "jpg":
      case "jpeg":
      case "png":
      case "gif":
      case "webp":
        return "image";
      case "pdf":
        return "pdf";
      case "doc":
      case "docx":
        return "word";
      case "xls":
      case "xlsx":
        return "excel";
      case "txt":
        return "text";
      default:
        return "other";
    }
  };

  const [receiptPreviewOpen, setReceiptPreviewOpen] = useState(false);
  const [receiptPreviewItem, setReceiptPreviewItem] = useState<ReceiptMediaItem | null>(null);
  const [receiptDocuments, setReceiptDocuments] = useState<IDocument[]>([]);
  const [pendingReceiptUploads, setPendingReceiptUploads] = useState<PendingReceiptUpload[]>([]);
  const [isUploadingReceipt, setIsUploadingReceipt] = useState(false);
  const [dropError, setDropError] = useState<string | null>(null);
  const [deletingReceiptIds, setDeletingReceiptIds] = useState<string[]>([]);
  const pendingReceiptPreviewMap = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    return () => {
      pendingReceiptPreviewMap.current.forEach((preview) => {
        if (preview?.startsWith("blob:")) {
          URL.revokeObjectURL(preview);
        }
      });
      pendingReceiptPreviewMap.current.clear();
    };
  }, []);

  const handleOpenReceiptPreview = (item: ReceiptMediaItem) => {
    setReceiptPreviewItem(item);
    setReceiptDocuments([{ uri: item.url }]);
    setReceiptPreviewOpen(true);
  };

  const methods = useForm({
    defaultValues: {
      attachments: currentExpense.receipt_url ? [currentExpense.receipt_url] : [],
    },
  });

  const navigate = useNavigate();

  const handleStatus = (newStatus: ExpenseStatus) => {
    const formData = new FormData();
    appendIfExists(formData, "_method", "PATCH");
    appendIfExists(formData, "status", newStatus);

    // company
    if (getExpenseZ.data?.result?.company) {
      appendIfExists(formData, "company", getExpenseZ.data.result.company);
    }

    // description
    if (getExpenseZ.data?.result?.description) {
      appendIfExists(formData, "description", getExpenseZ.data.result.description);
    }

    // type
    if (getExpenseZ.data?.result?.type) {
      appendIfExists(formData, "type", getExpenseZ.data.result.type);
    }

    // due_date
    if (getExpenseZ.data?.result?.due_date) {
      appendIfExists(formData, "due_date", formatDateToPayload(getExpenseZ.data.result.due_date));
    }

    // amount
    if (getExpenseZ.data?.result?.amount) {
      appendIfExists(formData, "amount", String(getExpenseZ.data.result.amount));
    }


    // for (const [key, value] of Object.entries(getExpenseZ.data?.result || {})) {
    //   if (value !== undefined && value !== null && key !== "id") {
    //     appendIfExists(formData,key, String(value));
    //   }
    // }

    updateExpenseZ.mutate({ id: id || "", formData }, {
      onSuccess: () => {
        // getExpenseZ.refetch();
      },
    });
  };

  const handleEdit = () => {
    navigate(`/expenses/edit/${id}`);
  };

  const handleDownloadReceipt = (item: ReceiptMediaItem) => {
    const link = document.createElement("a");
    link.href = item.url;
    link.download = item.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resolveUploadError = (error: unknown): string => {
    const apiError = error as ApiError | undefined;
    if (apiError?.errors) {
      if (Array.isArray(apiError.errors) && apiError.errors.length > 0) {
        return String(apiError.errors[0]);
      }
      if (!Array.isArray(apiError.errors)) {
        const firstKey = Object.keys(apiError.errors)[0];
        if (firstKey) {
          const message = apiError.errors[firstKey];
          if (Array.isArray(message) && message.length > 0) {
            return String(message[0]);
          }
        }
      }
    }
    return "Upload mislukt. Probeer het opnieuw.";
  };

  const removePendingUpload = useCallback((uploadId: string) => {
    const preview = pendingReceiptPreviewMap.current.get(uploadId);
    if (preview?.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }
    pendingReceiptPreviewMap.current.delete(uploadId);
    setPendingReceiptUploads((prev) => prev.filter((item) => item.id !== uploadId));
  }, []);

  const handleRemovePendingUpload = useCallback(
    (uploadId: string) => {
      removePendingUpload(uploadId);
      setDropError(null);
    },
    [removePendingUpload]
  );

  const getUrlsToKeep = useCallback(() => {
    const urls: string[] = [];
    expenseAttachments.forEach((attachment) => {
      if (attachment.url) {
        urls.push(attachment.url);
      }
    });
    return urls;
  }, [expenseAttachments]);

  const uploadReceiptFile = useCallback(
    async (file: File, uploadId: string) => {
      if (!id) return;
      const formData = new FormData();
      const urlsToKeep = getUrlsToKeep();
      urlsToKeep.forEach((url) => formData.append("urls[]", url));
      formData.append("attachments", file, file.name);
      await uploadExpenseAttachmentZ.mutateAsync({ id, formData });
      removePendingUpload(uploadId);
      await Promise.all([refetchExpense(), refetchExpenseAttachments()]);
    },
    [getUrlsToKeep, id, uploadExpenseAttachmentZ, removePendingUpload, refetchExpense, refetchExpenseAttachments]
  );

  const startReceiptUpload = useCallback(
    (file: File) => {
      const uploadId = `${file.name}-${Date.now()}`;
      const preview = URL.createObjectURL(file);
      pendingReceiptPreviewMap.current.set(uploadId, preview);
      setDropError(null);
      setPendingReceiptUploads((prev) => [
        ...prev,
        { id: uploadId, fileName: file.name, preview, status: "uploading" },
      ]);
      setIsUploadingReceipt(true);
      (async () => {
        try {
          await uploadReceiptFile(file, uploadId);
        } catch (error) {
          setPendingReceiptUploads((prev) =>
            prev.map((item) =>
              item.id === uploadId
                ? { ...item, status: "error", errorMessage: resolveUploadError(error) }
                : item
            )
          );
        } finally {
          setIsUploadingReceipt(false);
        }
      })();
    },
    [uploadReceiptFile]
  );

  const handleDropReceipts = useCallback(
    (acceptedFiles: File[]) => {
      if (!acceptedFiles.length) return;
      if (isUploadingReceipt) {
        setDropError("Wacht tot de huidige upload is afgerond.");
        return;
      }
      const file = acceptedFiles[0];
      startReceiptUpload(file);
    },
    [isUploadingReceipt, startReceiptUpload]
  );

  const isDeletingReceipt = useCallback(
    (attachmentId: string) => deletingReceiptIds.includes(attachmentId),
    [deletingReceiptIds]
  );

  const handleDeleteReceipt = useCallback(
    async (item: ReceiptMediaItem) => {
      if (!id || item.source !== "attachment") return;
      setDeletingReceiptIds((prev) => [...prev, item.id]);
      try {
        const remainingUrls = expenseAttachments
          .filter((attachment) => attachment.id !== item.id)
          .map((attachment) => attachment.url)
          .filter((url): url is string => Boolean(url));
        const formData = new FormData();
        remainingUrls.forEach((url) => formData.append("urls[]", url));
        await uploadExpenseAttachmentZ.mutateAsync({ id, formData });
        await refetchExpenseAttachments();
      } catch (error) {
        console.error("Failed to delete receipt", error);
      } finally {
        setDeletingReceiptIds((prev) => prev.filter((currentId) => currentId !== item.id));
      }
    },
    [id, expenseAttachments, uploadExpenseAttachmentZ, refetchExpenseAttachments]
  );

  const { getRootProps: receiptRootProps, getInputProps: receiptInputProps, isDragActive: isReceiptDragActive } = useDropzone({
    onDrop: handleDropReceipts,
    accept: { "image/*": [], "application/pdf": [] },
    multiple: false,
    maxFiles: 1,
    disabled: isUploadingReceipt,
  });


  // useEffect(() => {
  //   if (getExpenseAttachmentsZ.isSuccess && getExpenseAttachmentsZ.data.result) {
  //     const data = getExpenseAttachmentsZ.data.result.data;
  //     methods.reset({
  //       attachments: data.map((attachment) => {
  //         return attachment.url; // Assuming attachment.url is the URL of the attachment
  //         // if (typeof attachment === "string") {
  //         //   return attachment;
  //         // } else if (attachment instanceof File) {
  //         //   return attachment;
  //         // } else {
  //         //   return new File([], attachment.name || "attachment.pdf", { type: attachment.mime_type });
  //         // }
  //       }),
  //     });
  //   }
  // }, [getExpenseAttachmentsZ.isSuccess, getExpenseAttachmentsZ.data, methods]);


  return (
    <FormProvider {...methods}>
      <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            {currentExpense.description}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
            <span>{currentExpense.company}</span>
            <span>•</span>
            <span>{currentExpense?.created_at && formatIsoToDate(currentExpense?.created_at)}</span>
            <ExpenseStatusBadge status={currentExpense.status || "concept"} />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={() => navigate('/expenses')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Terug naar overzicht
          </Button>
          <Button
            onClick={handleEdit}
          >
            <Edit className="h-4 w-4 mr-2" />
            Bewerken
          </Button>
        </div>
      </div>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="receipt">Bon</TabsTrigger>
          {currentExpense.project_id && (
            <TabsTrigger value="project">Project</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="details" className="space-y-6 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Algemene informatie</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Bedrijf</p>
                    <p className="font-medium">{currentExpense.company}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Vervaldatum</p>
                    <p className="font-medium">
                      {currentExpense.due_date && formatIsoToDate(currentExpense.due_date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Type</p>
                    <div className="flex items-center">
                      <ExpenseTypeIcon type={currentExpense.type} className="mr-2" />
                      <span className="font-medium">{getTypeLabel(currentExpense.type)}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <ExpenseStatusBadge status={currentExpense.status || "concept"} />
                  </div>
                </div>

                {currentExpense.tags && currentExpense.tags.length > 0 && (
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Tags</p>
                    <div className="flex flex-wrap gap-1">
                      {currentExpense.tags.map(tag => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {currentExpense.notes && (
                  <div>
                    <p className="text-sm text-muted-foreground">Notities</p>
                    <p>{currentExpense.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Financiële details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Bedrag (excl. BTW)</p>
                      <p className="font-medium text-[16px]">{formatEuro(currentExpense.amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">BTW tarief</p>
                      <p className="font-medium text-[16px]">{currentExpense.percentage}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">BTW bedrag</p>
                      <p className="font-medium text-[16px]">{formatEuro(currentExpense.vat_amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Totaalbedrag (incl. BTW)</p>
                      <p className="font-medium text-[16px] text-primary">{formatEuro(currentExpense.total_amount)}</p>
                    </div>
                    {currentExpense.project_id && (
                      <div>
                        <p className="text-sm text-muted-foreground">Project</p>
                        <p className="font-medium text-[16px]">{currentExpense.project?.name}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status change actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Acties</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {/* {currentExpense.status === ExpenseStatusEnum.Concept && (
                  <>
                    <Button
                      variant="outline"
                      onClick={() => handleStatus(ExpenseStatusEnum.InTreatment)}
                    >
                      Ter goedkeuring indienen
                    </Button>
                  </>
                )} */}

                {currentExpense.status === ExpenseStatusEnum.Concept && (
                  <>
                    <Button
                      variant="default"
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => handleStatus(ExpenseStatusEnum.Approved)}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Goedkeuren
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleStatus(ExpenseStatusEnum.Rejected)}
                    >
                      <XIcon className="h-4 w-4 mr-2" />
                      Afkeuren
                    </Button>
                  </>
                )}

                {/* {currentExpense.status === "approved" && (
                  <Button
                    variant="outline"
                    onClick={() => handleStatus(ExpenseStatusEnum.Approved)}
                  >
                    Markeren als verwerkt
                  </Button>
                )} */}

                {currentExpense.status === "rejected" && (
                  <Button
                    variant="outline"
                    onClick={() => handleStatus(ExpenseStatusEnum.Incorporated)}
                  >
                    Opnieuw bewerken
                  </Button>
                )}

                <Button
                  variant="outline"

                >
                  <FileText className="h-4 w-4 mr-2" />
                  Exporteren als PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="receipt" className="space-y-6 pt-4">
          <Card>
            <CardHeader>
              {/* <CardTitle className="text-lg">Bonnen</CardTitle> */}
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border rounded-md p-4 bg-muted/30 space-y-4">
                <div
                  {...receiptRootProps()}
                  className={`p-4 border-2 border-dashed rounded-md py-[50px] text-center cursor-pointer bg-white transition ${
                    isUploadingReceipt ? "opacity-60 pointer-events-none" : ""
                  } ${isReceiptDragActive ? "border-primary bg-primary/10" : ""}`}
                >
                  <input {...receiptInputProps()} />
                  <p className="text-sm text-muted-foreground">
                  Sleep je bon (afbeelding of PDF) hierheen of klik om te kiezen. De upload start automatisch en wordt
                    direct verwerkt.
                  </p>
                  {isUploadingReceipt && (
                    <p className="text-xs text-muted-foreground mt-2">Bezig met uploaden...</p>
                  )}
                </div>
                {dropError && (
                  <p className="text-sm text-destructive">
                    {dropError}
                  </p>
                )}
                {pendingReceiptUploads.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {pendingReceiptUploads.map((upload) => {
                      const format = getReceiptFormat(upload.fileName);
                      return (
                        <div
                          key={upload.id}
                          className="relative w-32 h-32 border rounded flex items-center justify-center bg-white overflow-hidden"
                        >
                          {format === "image" ? (
                            <img src={upload.preview} alt={upload.fileName} className="object-cover w-full h-full" />
                          ) : (
                            <div className="flex flex-col items-center gap-2 p-2">
                              {formatIconMap[format]}
                              <span className="text-xs text-center truncate px-2">{upload.fileName}</span>
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black/70 text-white flex flex-col items-center justify-center gap-2 px-2 text-center">
                            {upload.status === "uploading" ? (
                              <>
                                <div className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span className="text-xs">Uploaden...</span>
                              </>
                            ) : (
                              <>
                                <span className="text-xs font-semibold">Upload mislukt</span>
                                {upload.errorMessage && (
                                  <span className="text-xs">{upload.errorMessage}</span>
                                )}
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleRemovePendingUpload(upload.id)}
                                >
                                  Verwijderen
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {receiptItems.length ? (
                  receiptItems.map((item) => {
                    const format = getReceiptFormat(item.url);
                    return (
                      <div
                        key={item.id}
                        className="aspect-square bg-gray-100 rounded-md flex flex-col items-center justify-center relative group gap-2"
                      >
                        {format === "image" ? (
                          <img src={item.url} alt={item.name} className="w-full h-full object-cover rounded-md" />
                        ) : (
                          <div className="flex flex-col items-center gap-2 py-4">
                            <div>{formatIconMap[format]}</div>
                            <span className="text-sm font-medium text-center truncate w-40">
                              {item.name}
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 p-2 bg-black/40 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="flex flex-col gap-2 items-center text-white">
                            <div className="text-center space-y-1">
                              <p className="text-sm truncate w-44">{item.name}</p>
                              <div className="text-xs flex items-center gap-1 justify-center">
                                <Calendar className="h-3.5 w-3.5" />
                                <span>{formatIsoToDate(item.created_at)}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                className="bg-white/90 text-gray-900 hover:bg-white"
                                onClick={() => handleDownloadReceipt(item)}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="default"
                                size="icon"
                                onClick={() => handleOpenReceiptPreview(item)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {item.source === "attachment" && (
                              <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  onClick={() => handleDeleteReceipt(item)}
                                  disabled={isDeletingReceipt(item.id)}
                                >
                                  {isDeletingReceipt(item.id) ? (
                                    <div className="h-4 w-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
                                  ) : (
                                    <Trash2 className="h-4 w-4" />
                                  )}
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-sm text-muted-foreground border rounded-md py-10">
                    Geen bon beschikbaar. Upload een bon om deze hier te bekijken.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {currentExpense.project_id && (
          <TabsContent value="project" className="space-y-6 pt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Project details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentExpense.project ? (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <h3 className="text-xl font-semibold">{currentExpense.project.name}</h3>
                        {currentExpense.project.description && (
                          <p className="text-muted-foreground">{currentExpense.project.description}</p>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/projects/${currentExpense.project?.id}`)}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Project openen
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Projectnummer</p>
                        <p className="font-medium">
                          {currentExpense.project.project_number ?? "Onbekend"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Status</p>
                        <p className="font-medium capitalize">
                          {currentExpense.project.status?.replace(/_/g, " ") ?? "Onbekend"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Startdatum</p>
                        <p className="font-medium">
                          {currentExpense.project.start_date
                            ? formatIsoToDate(currentExpense.project.start_date)
                            : "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Einddatum</p>
                        <p className="font-medium">
                          {currentExpense.project.end_date
                            ? formatIsoToDate(currentExpense.project.end_date)
                            : "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Budget</p>
                        <p className="font-medium">
                          {typeof currentExpense.project.budget === "number"
                            ? formatEuro(currentExpense.project.budget)
                            : "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Aangemaakt op</p>
                        <p className="font-medium">
                          {currentExpense.project.created_at
                            ? formatIsoToDate(currentExpense.project.created_at)
                            : "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground">
                    <p>Projectgegevens konden niet worden geladen.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
      </Layout>

      <Dialog open={receiptPreviewOpen} onOpenChange={setReceiptPreviewOpen}>
        <DialogContent className="w-[900px]">
          <DialogHeader>
            <DialogTitle>
              {receiptPreviewItem?.title}
            </DialogTitle>
          </DialogHeader>
          {receiptPreviewItem && (
            <div className="flex flex-col items-center gap-4">
              {getReceiptFormat(receiptPreviewItem.url) === "image" ? (
                <div className="w-full">
                  <ImageZoom src={receiptPreviewItem.url} alt={receiptPreviewItem.name} fullWidth />
                </div>
              ) : (
                <DocViewer
                  documents={receiptDocuments}
                  pluginRenderers={DocViewerRenderers}
                  config={{
                    header: {
                      disableHeader: true,
                      disableFileName: true,
                    },
                  }}
                  className="!bg-white w-full h-[70vh]"
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </FormProvider>
  );
};

export default ExpenseDetailPage;
