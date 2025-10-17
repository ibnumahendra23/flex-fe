import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, FileText, MessageCircle, Trash2 } from "lucide-react";
import { formatIsoToDate, formatRelativeDate } from "@/utils/format";
import {
  useDeleteAdminFeatureRequests,
  useGetAdminFeatureRequest,
  useGetAdminFeatureRequestComments,
  useUpdateAdminFeatureRequest,
} from "@/zustand/hooks/useAdminFeatureRequest";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { AdminFeatureRequestUpdateReq } from "@/zustand/types/adminFeatureRequestT";
import { useForm } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AdminFeatureRequestPriorityBadge, AdminFeatureRequestStatusBadge } from "./feature-requests/FeatureRequestBadges";
import Loader from "../ui/loader";
import { ConfirmDialog } from "../ui/confirm-dialog";

const STATUS_OPTIONS = [
  { value: "pending", label: "In afwachting" },
  { value: "in_progress", label: "In ontwikkeling" },
  { value: "completed", label: "Afgerond" },
  { value: "rejected", label: "Afgewezen" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Laag" },
  { value: "medium", label: "Normaal" },
  { value: "high", label: "Hoog" },
  { value: "urgent", label: "Urgent" },
];

export function AdminFeatureRequestDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [paramsComments] = useState<ParamGlobal>({ ...defaultParams, per_page: 25 });
  const [deleteDialog, setDeleteDialog] = useState(false);

  const methods = useForm<AdminFeatureRequestUpdateReq>({
    defaultValues: {
      status: undefined,
      priority: undefined,
      note: "",
    },
  });

  const getFeatureRequestZ = useGetAdminFeatureRequest(id || "");
  const featureRequest = getFeatureRequestZ.data?.result;

  const getCommentsZ = useGetAdminFeatureRequestComments(id || "", paramsComments);
  const comments = getCommentsZ.data?.result.data ?? [];

  const updateFeatureRequestZ = useUpdateAdminFeatureRequest();
  const deleteFeatureRequestZ = useDeleteAdminFeatureRequests();

  useEffect(() => {
    if (featureRequest) {
      methods.reset({
        status: featureRequest.status,
        priority: featureRequest.priority,
        note: "",
      });
    }
  }, [featureRequest, methods]);

  const handleSubmit = methods.handleSubmit(async (values) => {
    if (!id) return;
    try {
      await updateFeatureRequestZ.mutateAsync({ id, payload: values });
      methods.reset({ ...values, note: "" });
    } catch (error) {
      console.error("Error updating feature request:", error);
    }
  });

  const handleDelete = async () => {
    if (!id) return;
    try {
      await deleteFeatureRequestZ.mutateAsync({ ids: [id], force: false });
      setDeleteDialog(false);
      navigate("/admin/feature-requests");
    } catch (error) {
      console.error("Error deleting feature request:", error);
    }
  };

  const attachments = useMemo(() => featureRequest?.attachments ?? [], [featureRequest]);

  if (getFeatureRequestZ.isLoading) {
    return (
      <Layout>
        <Loader show />
      </Layout>
    );
  }

  if (!featureRequest) {
    return (
      <Layout>
        <Button variant="outline" onClick={() => navigate("/admin/feature-requests")} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Terug naar overzicht
        </Button>
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Feature request niet gevonden.
          </CardContent>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Button variant="outline" onClick={() => navigate("/admin/feature-requests")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Terug naar overzicht
        </Button>
        <div className="flex gap-2">
          <Button
            variant="destructive"
            onClick={() => setDeleteDialog(true)}
            disabled={deleteFeatureRequestZ.isPending}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Verwijderen
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-xl">{featureRequest.title}</CardTitle>
                  <CardDescription>ID: {featureRequest.id}</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <AdminFeatureRequestStatusBadge status={featureRequest.status} />
                  <AdminFeatureRequestPriorityBadge priority={featureRequest.priority} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>
                  Aangemaakt op {formatIsoToDate(featureRequest.created_at)} • Laatste update{" "}
                  {featureRequest.updated_at ? formatRelativeDate(new Date(featureRequest.updated_at)) : "-"}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-medium mb-1">Beschrijving</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {featureRequest.description}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium mb-1 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Bijlagen
                </h3>
                {attachments.length ? (
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {attachments.map((attachment, idx) => (
                      <li key={`${attachment}-${idx}`}>
                        <a
                          href={attachment}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary underline break-all"
                        >
                          {attachment}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">Geen bijlagen beschikbaar.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Reacties</CardTitle>
              <CardDescription>
                Bekijk de communicatie rondom dit feature request.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {getCommentsZ.isLoading ? (
                <div className="py-6 text-center text-muted-foreground">
                  Reacties laden...
                </div>
              ) : comments.length ? (
                comments.map((comment) => (
                  <div key={comment.id} className="rounded-md border p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-2">
                        <MessageCircle className="h-3 w-3" />
                        {comment.author?.name ?? "Onbekende gebruiker"} ({comment.author?.role ?? "onbekend"})
                      </span>
                      <span>{formatIsoToDate(comment.created_at)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground whitespace-pre-line">
                      {comment.message}
                    </p>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-muted-foreground">
                  Nog geen reacties op dit feature request.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Beheer</CardTitle>
              <CardDescription>Werk status en prioriteit bij of voeg een interne notitie toe.</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <span className="text-sm font-medium text-muted-foreground">Status</span>
                  <Select
                    value={methods.watch("status") ?? ""}
                    onValueChange={(value) => methods.setValue("status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecteer status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium text-muted-foreground">Prioriteit</span>
                  <Select
                    value={methods.watch("priority") ?? ""}
                    onValueChange={(value) => methods.setValue("priority", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecteer prioriteit" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRIORITY_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <span className="text-sm font-medium text-muted-foreground">Notitie</span>
                  <Textarea
                    placeholder="Voeg een interne notitie toe (optioneel)"
                    rows={4}
                    {...methods.register("note")}
                  />
                </div>
                <CardFooter className="px-0">
                  <Button type="submit" loading={updateFeatureRequestZ.isPending}>
                    Wijzigingen opslaan
                  </Button>
                </CardFooter>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={deleteDialog}
        onCancel={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        loading={deleteFeatureRequestZ.isPending}
        title="Feature request verwijderen"
        description="Weet je zeker dat je dit feature request wilt verwijderen? Deze actie kan niet ongedaan gemaakt worden."
        isConfirm={false}
      />
    </Layout>
  );
}
