
import { useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";

import { useNavigate } from "react-router-dom";
import { FormProvider, useForm } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExpenseStatus, ExpenseStatusEnum, ExpenseStatusMap } from "@/zustand/types/expenseT";
import { useGetExpense, useGetExpenseAttachments, useUpdateExpense, useUploadExpenseAttachment } from "@/zustand/hooks/useExpense";

import { Button } from "@/components/ui/button";
import { Edit, Receipt, Download, FileText, ArrowLeft, Check, XIcon, ExternalLink } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ExpenseRes } from "@/zustand/types/expenseT";
import ExpenseStatusBadge from "@/components/expenses/ExpenseStatusBadge";
import { ExpenseTypeIcon, getTypeLabel } from "@/components/expenses/ExpenseTypeIcon";
import { formatDateToPayload, formatEuro, formatIsoToDate, formatStringToDate } from "@/utils/format";
import { Badge } from "@/components/ui/badge";
import DropZoneBeta from "@/components/ui/drop-zone-beta/DropZoneBeta";
import { useEffect, useState } from "react";
import { ParamGlobal } from "@/zustand/types/apiT";
import { appendIfExists } from "@/utils/dataTransform";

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


const ExpenseDetailPage = () => {
  const { id } = useParams<{ id: string }>();

  const [paramsAttachments, setParamsAttachments] = useState<ParamGlobal>({
    page: 1,
    per_page: 10,
    search: "",
    filters: {},
    sorts: {},
  });


  const getExpenseZ = useGetExpense(id || "");
  const updateExpenseZ = useUpdateExpense();
  const uploadExpenseAttachmentZ = useUploadExpenseAttachment();
  const getExpenseAttachmentsZ = useGetExpenseAttachments(id || "", paramsAttachments);
  const currentExpense = getExpenseZ.data?.result || placeholderExpense;

  const methods = useForm({
    defaultValues: {
      attachments: currentExpense.receipt_url ? [currentExpense.receipt_url] : [],
    },
  });

  const navigate = useNavigate();

  const handleStatus = (newStatus: ExpenseStatus) => {
    // updateExpenseZ.mutate({ id ||"", status: newStatus }, {
    //   onSuccess: () => {
    //     getExpenseZ.refetch();
    //   },
    // });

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

  const handleUploadAttachment = async (file: File) => {
    if (!id) return;

    const formData = new FormData();
    appendIfExists(formData, "file", file);
    uploadExpenseAttachmentZ.mutate({ id, formData }, {
      onSuccess: () => {
        getExpenseZ.refetch();
      },
    });
  };

  const onSubmit = (data: {
    attachments: (File | string)[];
  }) => {
    if (!id) return;
    const formData = new FormData();
    const files = data.attachments || [];

    const urls = files.filter((f) => typeof f === "string");
    const newFiles = files.filter((f) => f instanceof File);

    urls.forEach((url: string) => appendIfExists(formData, "urls[]", url));
    newFiles.forEach((file: File) => appendIfExists(formData, "attachments[]", file));

    uploadExpenseAttachmentZ.mutate({ id, formData }, {
      onSuccess: () => {
        getExpenseZ.refetch();
      }
    });
  };


  useEffect(() => {
    if (getExpenseAttachmentsZ.isSuccess && getExpenseAttachmentsZ.data.result) {
      const data = getExpenseAttachmentsZ.data.result.data;
      methods.reset({
        attachments: data.map((attachment) => {
          return attachment.url; // Assuming attachment.url is the URL of the attachment
          // if (typeof attachment === "string") {
          //   return attachment;
          // } else if (attachment instanceof File) {
          //   return attachment;
          // } else {
          //   return new File([], attachment.name || "attachment.pdf", { type: attachment.mime_type });
          // }
        }),
      });
    }
  }, [getExpenseAttachmentsZ.isSuccess, getExpenseAttachmentsZ.data, methods]);


  return (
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
          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
              {currentExpense.receipt_url ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Bon details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border rounded-md p-4 flex flex-col items-center">
                      <img
                        src={currentExpense.receipt_url}
                        alt="Receipt"
                        className="max-w-full max-h-96 object-contain mb-4"
                      />
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    </div>

                    <div className="text-sm text-center text-muted-foreground">
                      Ontvangstbewijs geüpload op {currentExpense?.created_at && formatIsoToDate(currentExpense?.created_at)}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Bon toevoegen</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <DropZoneBeta name="attachments" defaultUrls={
                      methods.getValues("attachments") || []}
                    />
                    <Button variant="outline">
                      <Receipt className="h-4 w-4 mr-2" />
                      Update bon
                    </Button>
                  </CardContent>
                </Card>
              )}
            </form>
          </FormProvider>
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
  );
};

export default ExpenseDetailPage;
