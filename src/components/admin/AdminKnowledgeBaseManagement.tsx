
import React, { useCallback, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Book, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import {
  useCreateAdminFaq,
  useCreateAdminFaqCategory,
  useDeleteAdminFaq,
  useGetAdminFaqCategories,
  useGetAdminFaqs,
  useUpdateAdminFaq,
} from "@/zustand/hooks/useAdminFaq";
import { CategoryDialog } from "@/components/admin/knowledge-base/CategoryDialog";
import { KnowledgeBaseEntryDialog } from "@/components/admin/knowledge-base/KnowledgeBaseEntryDialog";
import { DeleteEntryDialog } from "@/components/admin/knowledge-base/DeleteEntryDialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { AdminFaqRes } from "@/zustand/types/adminFaqT";
import { KnowledgeBaseEntry } from "@/types/knowledge-base";
import { Layout } from "../layout/Layout";

const defaultFaqParams: ParamGlobal = {
  page: 1,
  per_page: 10,
  search: "",
  filters: {},
  sorts: {},
};

const categoryParams: ParamGlobal = {
  page: 1,
  per_page: 50,
};

export function AdminKnowledgeBaseManagement() {
  const [faqParams, setFaqParams] = useState<ParamGlobal>(defaultFaqParams);
  const [searchQuery, setSearchQuery] = useState("");
  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AdminFaqRes | null>(null);

  const faqQuery = useGetAdminFaqs({ ...faqParams, search: searchQuery });
  const categoriesQuery = useGetAdminFaqCategories(categoryParams);
  const createFaqMutation = useCreateAdminFaq();
  const updateFaqMutation = useUpdateAdminFaq();
  const deleteFaqMutation = useDeleteAdminFaq();
  const createCategoryMutation = useCreateAdminFaqCategory();

  const categories = categoriesQuery.data?.result.data ?? [];
  const faqs = faqQuery.data?.result.data ?? [];
  const meta = faqQuery.data?.result.meta;

  const handleCreateEntry = useCallback(() => {
    setEditingEntry(null);
    setEntryDialogOpen(true);
  }, []);

  const handleEditEntry = useCallback((entry: AdminFaqRes) => {
    setEditingEntry(entry);
    setEntryDialogOpen(true);
  }, []);

  const handleDeleteEntry = useCallback((entry: AdminFaqRes) => {
    setEditingEntry(entry);
    setDeleteDialogOpen(true);
  }, []);

  const columns = useMemo<CustomColumnDef<AdminFaqRes>[]>(() => [
    {
      accessorKey: "question",
      header: "Vraag",
      cell: (info) => info.row.original.question,
    },
    {
      accessorKey: "category_name",
      header: "Categorie",
      cell: (info) => info.row.original.category_name ?? "-",
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: (info) => (
        <Badge variant="secondary">{info.row.original.type}</Badge>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (info) => (
        <Badge variant={info.row.original.status === "published" ? "success" : "secondary"}>
          {info.row.original.status === "published" ? "Gepubliceerd" : "Concept"}
        </Badge>
      ),
    },
    {
      accessorKey: "updated_at",
      header: "Bijgewerkt",
      cell: (info) => format(new Date(info.row.original.updated_at), "dd-MM-yyyy"),
    },
    {
      id: "actions",
      header: "Acties",
      cell: (info) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleEditEntry(info.row.original)}>
            Bewerken
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={() => handleDeleteEntry(info.row.original)}
          >
            Verwijderen
          </Button>
        </div>
      ),
    },
  ], [handleDeleteEntry, handleEditEntry]);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setFaqParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleEntrySubmit = async (formData: FormData, isUpdate: boolean) => {
    if (isUpdate && editingEntry) {
      formData.append("_method", "patch");
      await updateFaqMutation.mutateAsync({ id: editingEntry.id, payload: formData });
    } else {
      await createFaqMutation.mutateAsync(formData);
    }
    setEntryDialogOpen(false);
  };

  const handleDeleteConfirm = async () => {
    if (!editingEntry) return;
    await deleteFaqMutation.mutateAsync({ ids: [editingEntry.id] });
    setDeleteDialogOpen(false);
  };

  const handleCreateCategory = () => {
    setCategoryDialogOpen(true);
  };

  const handleSaveCategory = async (data: { name: string; description?: string }) => {
    await createCategoryMutation.mutateAsync(data);
    setCategoryDialogOpen(false);
  };

  return (
    <Layout>
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Book className="h-5 w-5" />
            Kennisbank
          </CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCreateCategory}>
              <Plus className="h-4 w-4 mr-1" />
              Categorie
            </Button>
            <Button onClick={handleCreateEntry}>
              <Plus className="h-4 w-4 mr-1" />
              Item
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Zoeken in kennisbank..."
              className="pl-8"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <TableTanstack
            columns={columns}
            data={faqs}
            meta={meta}
            params={faqParams}
            onParamsChange={handleParamsChange}
            isLoading={faqQuery.isLoading}
            filterOptions={{
              status: {
                label: "Status",
                type: FilterType.SELECT,
                options: [
                  { value: "published", label: "Gepubliceerd" },
                  { value: "concept", label: "Concept" },
                ],
              },
            }}
          />
        </CardContent>

        <KnowledgeBaseEntryDialog
          open={entryDialogOpen}
          onOpenChange={setEntryDialogOpen}
          onSubmit={handleEntrySubmit}
          entryId={editingEntry?.id}
          categories={categories}
          isSubmitting={createFaqMutation.isPending || updateFaqMutation.isPending}
          initialValues={editingEntry ? {
            question: editingEntry.question,
            answer: editingEntry.answer,
            type: editingEntry.type,
            category_id: editingEntry.category_id,
            published: editingEntry.status === "published",
          } : undefined}
        />

        <CategoryDialog
          open={categoryDialogOpen}
          onOpenChange={setCategoryDialogOpen}
          onSave={handleSaveCategory}
        />

        <DeleteEntryDialog
          open={deleteDialogOpen}
          onOpenChange={setDeleteDialogOpen}
          onConfirm={handleDeleteConfirm}
          entry={editingEntry ? ({
            id: editingEntry.id,
            question: editingEntry.question,
            answer: editingEntry.answer,
            type: editingEntry.type,
            mediaUrl: editingEntry.attachment_url ?? undefined,
            categoryId: editingEntry.category_id,
            published: editingEntry.status === "published",
            createdAt: editingEntry.created_at,
            updatedAt: editingEntry.updated_at,
          } as KnowledgeBaseEntry) : null}
        />
      </Card>
    </Layout>
  );
}
