import { useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { RequestsHeader } from "@/components/requests/RequestsHeader";
import { StatusFilter } from "@/components/requests/StatusFilter";
import { RequestCard } from "@/components/requests/RequestCard";
import { CreateRequestDialog } from "@/components/requests/CreateRequestDialog";
import { RequestDialog } from "@/components/requests/RequestDialog";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import {
  FeatureRequestCommentReq,
  FeatureRequestReq,
} from "@/zustand/types/featureRequestT";
import {
  useCreateFeatureRequest,
  useCreateFeatureRequestComment,
  useGetFeatureRequest,
  useGetFeatureRequestComments,
  useGetFeatureRequests,
  useReactFeatureRequest,
  useUpdateFeatureRequest,
} from "@/zustand/hooks/useFeatureRequest";
import { FeatureRequestReactionType } from "@/zustand/types/featureRequestT";
import { AdminFeatureRequestStatus } from "@/zustand/types/adminFeatureRequestT";
import { Input } from "@/components/ui/input";

export default function Requests() {
  const [params] = useState<ParamGlobal>({ ...defaultParams, per_page: 20 });
  const [commentParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 50 });
  const [selectedStatus, setSelectedStatus] = useState<AdminFeatureRequestStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  const getFeatureRequestsZ = useGetFeatureRequests(params);
  const createFeatureRequestZ = useCreateFeatureRequest();
  const updateFeatureRequestZ = useUpdateFeatureRequest();
  const reactFeatureRequestZ = useReactFeatureRequest();
  const createFeatureRequestCommentZ = useCreateFeatureRequestComment();

  const requests = useMemo(
    () => getFeatureRequestsZ.data?.result.data ?? [],
    [getFeatureRequestsZ.data]
  );

  const filteredRequests = useMemo(() => {
    return requests
      .filter((request) =>
        selectedStatus === "all" ? true : request.status === selectedStatus
      )
      .filter((request) =>
        request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => (b.likes - b.dislikes) - (a.likes - a.dislikes));
  }, [requests, selectedStatus, searchQuery]);

  const selectedRequestQuery = useGetFeatureRequest(selectedRequestId || "");
  const selectedRequest = selectedRequestQuery.data?.result || requests.find((req) => req.id === selectedRequestId);

  const featureRequestCommentsZ = useGetFeatureRequestComments(selectedRequestId || "", commentParams);
  const comments = featureRequestCommentsZ.data?.result.data ?? [];

  const handleCreateRequest = async (values: FeatureRequestReq) => {
    try {
      const response = await createFeatureRequestZ.mutateAsync(values);
      const newId = response.result?.id;
      if (newId) {
        setSelectedRequestId(newId);
      }
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error("Error creating feature request:", error);
    }
  };

  const handleSelectRequest = (requestId: string) => {
    setSelectedRequestId(requestId);
  };

  const handleCloseRequestDialog = () => {
    setSelectedRequestId(null);
  };

  const handleReaction = async (requestId: string, reaction: FeatureRequestReactionType) => {
    if (!reaction) return;
    try {
      await reactFeatureRequestZ.mutateAsync({ id: requestId, payload: { reaction } });
    } catch (error) {
      console.error("Error reacting to feature request:", error);
    }
  };

  const handleAddComment = async (requestId: string, payload: FeatureRequestCommentReq) => {
    try {
      await createFeatureRequestCommentZ.mutateAsync({ id: requestId, payload });
      featureRequestCommentsZ.refetch();
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  const handleUpdateStatus = async (requestId: string, status: AdminFeatureRequestStatus) => {
    try {
      await updateFeatureRequestZ.mutateAsync({ id: requestId, payload: { status } });
    } catch (error) {
      console.error("Error updating feature request status:", error);
    }
  };

  return (
    <Layout>
      <RequestsHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onCreateRequest={() => setIsCreateDialogOpen(true)}
      />
      {/* 
      <StatusFilter
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
      /> */}

      <Input
          placeholder="Zoeken..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-[200px]"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRequests.map((request) => (
          <RequestCard
            key={request.id}
            request={request}
            onReact={handleReaction}
            onSelect={handleSelectRequest}
          />
        ))}
        {!filteredRequests.length && (
          <div className="col-span-full text-center py-10">
            <p className="text-muted-foreground">
              Geen requests gevonden. Maak een nieuwe aan!
            </p>
          </div>
        )}
      </div>

      <CreateRequestDialog
        isOpen={isCreateDialogOpen}
        onClose={() => setIsCreateDialogOpen(false)}
        onSubmit={handleCreateRequest}
        isSubmitting={createFeatureRequestZ.isPending}
      />

      <RequestDialog
        request={selectedRequest}
        comments={comments}
        isOpen={Boolean(selectedRequestId)}
        onClose={handleCloseRequestDialog}
        onReact={handleReaction}
        onAddComment={handleAddComment}
        onUpdateStatus={handleUpdateStatus}
        canUpdateStatus={false}
        isPostingComment={createFeatureRequestCommentZ.isPending}
        isUpdatingStatus={updateFeatureRequestZ.isPending}
        isLoadingComments={featureRequestCommentsZ.isLoading}
      />
    </Layout>
  );
}
