
import React, { useCallback, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import { useCreateCommunityPost, useGetCommunityGroups, useGetCommunityPosts } from "@/zustand/hooks/useCommunity";
import { CommunityPostRes } from "@/zustand/types/communityT";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { CommunityPostDialog } from "./community/CommunityPostDialog";
import { MessageSquare, PlusCircle } from "lucide-react";
import { Layout } from "../layout/Layout";

const defaultParams: ParamGlobal = {
  page: 1,
  per_page: 10,
  search: "",
  filters: {},
  sorts: {},
};

const typeLabels: Record<string, string> = {
  general: "Algemeen",
  job_listing: "Vacature",
  project_showcase: "Project",
  outsource_work: "Uitbesteden",
  technical_advice: "Technisch advies",
  legal_advice: "Juridisch advies",
  image: "Afbeelding",
  article: "Artikel",
  link: "Link",
};

export function AdminCommunityManagement() {
  const [params, setParams] = useState<ParamGlobal>(defaultParams);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const postsQuery = useGetCommunityPosts(params);
  const groupsQuery = useGetCommunityGroups(defaultParams);
  const createPostMutation = useCreateCommunityPost();

  const data = postsQuery.data?.result.data ?? [];
  const meta = postsQuery.data?.result.meta;
  const groups = groupsQuery.data?.result.data ?? [];

  const columns = useMemo<CustomColumnDef<CommunityPostRes>[]>(() => [
    {
      accessorKey: "title",
      header: "Titel",
      cell: (info) => (
        <div className="flex flex-col">
          <span className="font-medium">{info.row.original.title}</span>
          <span className="text-xs text-muted-foreground">{info.row.original.author?.name ?? "Onbekende auteur"}</span>
        </div>
      ),
    },
    {
      accessorKey: "group_id",
      header: "Groep",
      cell: (info) => info.row.original.group_name ?? "-",
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: (info) => (
        <Badge variant="secondary">
          {typeLabels[info.row.original.type] ?? info.row.original.type}
        </Badge>
      ),
    },
    {
      accessorKey: "like_count",
      header: "Likes",
      cell: (info) => info.row.original.like_count ?? 0,
    },
    {
      accessorKey: "comment_count",
      header: "Reacties",
      cell: (info) => info.row.original.comment_count ?? 0,
    },
    {
      accessorKey: "created_at",
      header: "Geplaatst",
      cell: (info) => format(new Date(info.row.original.created_at), "dd-MM-yyyy"),
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleCreatePost = useCallback(async (formData: FormData) => {
    await createPostMutation.mutateAsync(formData);
    setCreateDialogOpen(false);
  }, [createPostMutation]);

  return (
    <Layout>
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Community beheer
          </CardTitle>
          <Button onClick={() => setCreateDialogOpen(true)} disabled={groups.length === 0}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Nieuw bericht
          </Button>
        </CardHeader>
        <CardContent>
          <TableTanstack
            columns={columns}
            data={data}
            meta={meta}
            params={params}
            onParamsChange={handleParamsChange}
            isLoading={postsQuery.isLoading}
            filterOptions={{
              type: {
                label: "Type",
                type: FilterType.SELECT,
                options: Object.entries(typeLabels).map(([value, label]) => ({ value, label })),
              },
            }}
          />
        </CardContent>

        <CommunityPostDialog
          groups={groups}
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          onSubmit={handleCreatePost}
          isSubmitting={createPostMutation.isPending}
        />
      </Card>
    </Layout>
  );
}
