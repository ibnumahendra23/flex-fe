
import { SetStateAction, useCallback, useMemo, useState } from "react";
import { FolderIcon, Plus, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { FilterType, ParamGlobal } from "@/zustand/types/apiT";
import {
  useCreateAdminFaq,
  useCreateAdminFaqCategory,
  useDeleteAdminFaq,
  useDeleteAdminFaqCategories,
  useGetAdminFaqCategories,
  useGetAdminFaqs,
  useUpdateAdminFaq,
  useUpdateAdminFaqCategory,
} from "@/zustand/hooks/useAdminFaq";
import { CategoryDialog } from "@/components/admin/knowledge-base/CategoryDialog";
import { KnowledgeBaseEntryDialog } from "@/components/admin/knowledge-base/KnowledgeBaseEntryDialog";
import { DeleteEntryDialog } from "@/components/admin/knowledge-base/DeleteEntryDialog";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { AdminFaqCategoryRes, AdminFaqRes } from "@/zustand/types/adminFaqT";
import { KnowledgeBaseEntry } from "@/types/knowledge-base";
import { Layout } from "../layout/Layout";
import AdminFaqCategoryCanvas from "./knowledge-base/CategoryCanvas";
import { Offcanvas } from "tw-elements";

const defaultFaqParams: ParamGlobal = {
  page: 1,
  per_page: 10,
  search: "",
  filters: {},
  sorts: {},
};


export function AdminKnowledgeBaseManagement() {
  const [faqParams, setFaqParams] = useState<ParamGlobal>(defaultFaqParams);
  const [categoryParams, setCategoryParams] = useState<ParamGlobal>(defaultFaqParams);
  const [searchQuery, setSearchQuery] = useState("");
  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AdminFaqRes | null>(null);

  const getAdminFaqsZ = useGetAdminFaqs({ ...faqParams, search: searchQuery });
  const createAdminFaqZ = useCreateAdminFaq();
  const updateAdminFaqZ = useUpdateAdminFaq();
  const deleteAdminFaqZ = useDeleteAdminFaq();

  const getAdminFaqCategoriesZ = useGetAdminFaqCategories(categoryParams);
  const createAdminFaqCategoryZ = useCreateAdminFaqCategory();
  const updateAdminFaqCategoryZ = useUpdateAdminFaqCategory();
  const deleteAdminFaqCategoriesZ = useDeleteAdminFaqCategories();

  const categories = getAdminFaqCategoriesZ.data?.result.data ?? [];
  const faqs = getAdminFaqsZ.data?.result.data ?? [];
  const meta = getAdminFaqsZ.data?.result.meta;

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

  const handleStoreEntry = async (formData: FormData, isUpdate: boolean) => {
    if (isUpdate && editingEntry) {
      formData.append("_method", "patch");
      await updateAdminFaqZ.mutateAsync({ id: editingEntry.id, payload: formData });
    } else {
      await createAdminFaqZ.mutateAsync(formData);
    }
    setEntryDialogOpen(false);
  };

  const handleDeleteConfirm = async () => {
    if (!editingEntry) return;
    await deleteAdminFaqZ.mutateAsync({ ids: [editingEntry.id] });
    setDeleteDialogOpen(false);
  };

  const handleCreateCategory = () => {
    setCategoryDialogOpen(true);
  };

  const handleSaveCategory = async (data: { name: string; description?: string }) => {
    await createAdminFaqCategoryZ.mutateAsync(data);
    setCategoryDialogOpen(false);
  };

  const closeFaqCategoryCanvas = () => {
    const instance = Offcanvas.getInstance("#adminFaqCategoryCanvas");
    instance?.hide();
  };

  const openFaqCategoryCanvas = () => {
    const instance = Offcanvas.getInstance("#adminFaqCategoryCanvas");
    instance?.show();
  };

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


  return (
    <Layout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            Kennisbank Beheer
          </h1>
          <p className="text-muted-foreground">
            Beheer en monitor alle kennisbank items en categorieën
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            data-twe-offcanvas-toggle
            data-twe-target="#adminFaqCategoryCanvas"
            aria-controls="adminFaqCategoryCanvas"
            data-twe-ripple-init
            data-twe-ripple-color="light"
          >
            <FolderIcon className="mr-2 h-4 w-4" />
            Categorie
          </Button>
          <Button type="button" onClick={handleCreateEntry}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Nieuw Item
          </Button>
        </div>
      </div>
      <TableTanstack
        columns={columns}
        data={faqs}
        meta={meta}
        params={faqParams}
        onParamsChange={handleParamsChange}
        isLoading={getAdminFaqsZ.isLoading}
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
      <KnowledgeBaseEntryDialog
        open={entryDialogOpen}
        onOpenChange={setEntryDialogOpen}
        onSubmit={handleStoreEntry}
        entryId={editingEntry?.id}
        categories={categories}
        isSubmitting={createAdminFaqZ.isPending || updateAdminFaqZ.isPending}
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

      <AdminFaqCategoryCanvas
        handleCreateCategory={handleCreateCategory}
        handleEditCategory={handleEditCategory}
        handleDeleteCategory={handleDeleteCategory}
        getAdminFaqCategoryZ={getAdminFaqCategoriesZ}
        params={categoryParams}
        setParams={setCategoryParams}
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
    </Layout>
  );
}
