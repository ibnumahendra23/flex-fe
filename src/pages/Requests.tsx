import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { RequestsHeader } from "@/components/requests/RequestsHeader";
import { RequestCard } from "@/components/requests/RequestCard";
import { CreateRequestDialog } from "@/components/requests/CreateRequestDialog";
import { RequestDialog } from "@/components/requests/RequestDialog";
import { defaultParams, Meta, ParamGlobal } from "@/zustand/types/apiT";
import {
  FeatureRequestCommentReq,
  FeatureRequestReq,
  FeatureRequestRes,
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
import { Button } from "@/components/ui/button";
import { useDebounce } from "use-debounce";

export default function Requests() {
  const [requestParams, setRequestParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 6 });
  const [commentParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 50 });
  const [selectedStatus, setSelectedStatus] = useState<AdminFeatureRequestStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [requestEntries, setRequestEntries] = useState<FeatureRequestRes[]>([]);
  const [requestsMeta, setRequestsMeta] = useState<Meta | null>(null);
  const [debouncedSearch] = useDebounce(searchQuery, 400);
  const currentPage = requestParams.page ?? 1;

  const getFeatureRequestsZ = useGetFeatureRequests(requestParams);
  const createFeatureRequestZ = useCreateFeatureRequest();
  const updateFeatureRequestZ = useUpdateFeatureRequest();
  const reactFeatureRequestZ = useReactFeatureRequest();
  const createFeatureRequestCommentZ = useCreateFeatureRequestComment();

  useEffect(() => {
    setRequestParams((prev) => {
      if ((prev.search ?? "") === debouncedSearch) return prev;
      return { ...prev, search: debouncedSearch, page: 1 };
    });
  }, [debouncedSearch]);

  useEffect(() => {
    const result = getFeatureRequestsZ.data?.result;
    if (!result) {
      if (!getFeatureRequestsZ.isFetching && currentPage === 1) {
        setRequestEntries([]);
        setRequestsMeta(null);
      }
      return;
    }

    setRequestsMeta(result.meta);
    setRequestEntries((prev) => {
      if (currentPage === 1) {
        return result.data;
      }

      const existingIds = new Set(prev.map((entry) => entry.id));
      const newEntries = result.data.filter((entry) => !existingIds.has(entry.id));
      return [...prev, ...newEntries];
    });
  }, [getFeatureRequestsZ.data, getFeatureRequestsZ.isFetching, currentPage]);

  const filteredRequests = useMemo(() => {
    return requestEntries
      .filter((request) =>
        selectedStatus === "all" ? true : request.status === selectedStatus
      )
      .filter((request) =>
        request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => (b.likes - b.dislikes) - (a.likes - a.dislikes));
  }, [requestEntries, selectedStatus, searchQuery]);

  const selectedRequestQuery = useGetFeatureRequest(selectedRequestId || "");
  const selectedRequest =
    selectedRequestQuery.data?.result || requestEntries.find((req) => req.id === selectedRequestId);

  const featureRequestCommentsZ = useGetFeatureRequestComments(selectedRequestId || "", commentParams);
  const comments = featureRequestCommentsZ.data?.result.data ?? [];
  const isInitialLoading = getFeatureRequestsZ.isLoading && !getFeatureRequestsZ.data && currentPage === 1;
  const hasMoreRequests = requestsMeta ? requestsMeta.current_page < requestsMeta.last_page : false;
  const isLoadingMore =
    getFeatureRequestsZ.isFetching && currentPage > (requestsMeta?.current_page ?? 1);

  const handleCreateRequest = async (values: FeatureRequestReq) => {
    try {
      const response = await createFeatureRequestZ.mutateAsync(values);
      const newId = response.result?.id;
      if (newId) {
        setSelectedRequestId(newId);
      }
      setIsCreateDialogOpen(false);
      setRequestParams((prev) => ({ ...prev, page: 1 }));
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

  const handleShowOlder = () => {
    setRequestParams((prev) => {
      const nextPage = (prev.page ?? 1) + 1;
      if (requestsMeta && (prev.page ?? 1) >= requestsMeta.last_page) {
        return prev;
      }
      return { ...prev, page: nextPage };
    });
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

      {/* <Input
          placeholder="Zoeken..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-[200px]"
      /> */}

      {isInitialLoading ? (
        <div className="text-center py-10 text-muted-foreground">
          Requests laden...
        </div>
      ) : (
        <>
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

          {hasMoreRequests && requestEntries.length > 0 && (
            <div className="flex justify-center mt-10">
              <Button variant="outline" onClick={handleShowOlder} disabled={isLoadingMore}>
                {isLoadingMore ? "Loading..." : "Show older"}
              </Button>
            </div>
          )}
        </>
      )}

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
