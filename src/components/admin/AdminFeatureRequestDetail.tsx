import { useEffect, useState } from "react";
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
import { ArrowLeft, Calendar } from "lucide-react";
import { formatIsoToDate } from "@/utils/format";
import {
  useGetAdminFeatureRequest,
  useGetAdminFeatureRequestComments,
  useUpdateAdminFeatureRequest,
} from "@/zustand/hooks/useAdminFeatureRequest";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { useForm } from "react-hook-form";
import { AdminFeatureRequestStatus, AdminFeatureRequestUpdateReq, mapFeatureRequestStatus } from "@/zustand/types/adminFeatureRequestT";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AdminFeatureRequestStatusBadge } from "./feature-requests/FeatureRequestBadges";
import Loader from "../ui/loader";
import { appendIfExists } from "@/utils/dataTransform";

export function AdminFeatureRequestDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [paramsComments] = useState<ParamGlobal>({ ...defaultParams, per_page: 25 });
  // const [deleteDialog, setDeleteDialog] = useState(false);

  const methods = useForm<AdminFeatureRequestUpdateReq>();

  const getFeatureRequestZ = useGetAdminFeatureRequest(id || "");
  const featureRequest = getFeatureRequestZ.data?.result;

  const getCommentsZ = useGetAdminFeatureRequestComments(id || "", paramsComments);
  const comments = getCommentsZ.data?.result.data ?? [];

  const updateFeatureRequestZ = useUpdateAdminFeatureRequest();
  // const deleteFeatureRequestZ = useDeleteAdminFeatureRequests();

  useEffect(() => {
    if (featureRequest) {
      methods.reset({
        status: featureRequest.status,
      });
    }
  }, [featureRequest, methods]);

  const handleSubmit = methods.handleSubmit(async (values) => {
    if (!id) return;
    try {
      const formData = new FormData();

      appendIfExists(formData, "_method", "PUT");
      appendIfExists(formData, "status", values.status);
      await updateFeatureRequestZ.mutateAsync({ id, payload: formData });
      methods.reset(values);
    } catch (error) {
      console.error("Error updating feature request:", error);
    }
  });

  // const handleDelete = async () => {
  //   if (!id) return;
  //   try {
  //     await deleteFeatureRequestZ.mutateAsync({ ids: [id], force: false });
  //     setDeleteDialog(false);
  //     navigate("/feature-requests");
  //   } catch (error) {
  //     console.error("Error deleting feature request:", error);
  //   }
  // };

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
        <Button variant="outline" onClick={() => navigate("/feature-requests")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Terug naar overzicht
        </Button>
        {/* <div className="flex gap-2">
          <Button
            variant="destructive"
            onClick={() => setDeleteDialog(true)}
            disabled={deleteFeatureRequestZ.isPending}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Verwijderen
          </Button>
        </div> */}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <CardDescription className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                <span className="text-[14px]">
                  {formatIsoToDate(featureRequest.created_at)}
                </span>
              </CardDescription>
              <AdminFeatureRequestStatusBadge status={featureRequest.status} />
            </CardHeader>
            <CardContent className="space-y-4">
              <CardTitle className="text-xl">{featureRequest.title}</CardTitle>
              <p className="text-sm text-muted-foreground whitespace-pre-line">
                {featureRequest.description}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Beheer</CardTitle>
              <CardDescription>
                Wijzig de status van dit feature request.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <span className="text-sm font-medium text-muted-foreground">Status</span>
                  <Select
                    value={methods.watch("status") ?? ""}
                    onValueChange={(value: AdminFeatureRequestStatus) => methods.setValue("status", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecteer status" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(mapFeatureRequestStatus).map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <CardFooter className="px-0 pb-0">
                  <Button type="submit" loading={updateFeatureRequestZ.isPending}>
                    Wijzigingen opslaan
                  </Button>
                </CardFooter>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-2 ">
          <Card>
            <CardHeader>
              <CardTitle>Reacties</CardTitle>
              <CardDescription>
                Bekijk de communicatie rondom dit feature request.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 min-h-[480px] max-h-[480px] overflow-y-auto">
                {getCommentsZ.isLoading ? (
                  <div className="py-6 text-center text-muted-foreground">
                    Reacties laden...
                  </div>
                ) : comments.length ? (
                  comments.map((comment) => (
                    <div key={comment.id} className="rounded-md border p-4 space-y-0">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2">
                          {comment.user.name}
                        </span>
                        <span className="text-[12px]">{formatIsoToDate(comment.created_at, "dd/MM/yyyy HH:mm")}</span>
                      </div>
                      <p className="text-sm text-muted-foreground whitespace-pre-line">
                        {comment.comment}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-muted-foreground">
                    Nog geen reacties op dit feature request.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* <ConfirmDialog
        open={deleteDialog}
        onCancel={() => setDeleteDialog(false)}
        onConfirm={handleDelete}
        loading={deleteFeatureRequestZ.isPending}
        title="Feature request verwijderen"
        description="Weet je zeker dat je dit feature request wilt verwijderen? Deze actie kan niet ongedaan gemaakt worden."
        isConfirm={false}
      /> */}
    </Layout>
  );
}
