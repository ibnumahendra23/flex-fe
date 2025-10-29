
import { useCallback, useEffect, useMemo, useState } from "react";
import { FolderIcon, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { defaultParams, FilterType, ParamGlobal } from "@/zustand/types/apiT";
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
import { AdminFaqCategoryReq, AdminFaqCategoryRes, AdminFaqReq, AdminFaqRes, mapFaqStatus, mapFaqType } from "@/zustand/types/adminFaqT";
import { Layout } from "../layout/Layout";
import AdminFaqCategoryCanvas from "./knowledge-base/CategoryCanvas";
import { Offcanvas } from "tw-elements";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatIsoToDate } from "@/utils/format";
import KnowledgeBaseBadgeStatus from "./knowledge-base/KnowledgeBaseBadgeStatus";
import KnowledgeBaseBadgeType from "./knowledge-base/KnowledgeBaseBadgeType";
import { appendIfExists } from "@/utils/dataTransform";

export function AdminKnowledgeBaseManagement() {
  const [faqParams, setFaqParams] = useState<ParamGlobal>(defaultParams);
  const [categoryParams, setCategoryParams] = useState<ParamGlobal>(defaultParams);
  const [entryDialogOpen, setEntryDialogOpen] = useState(false);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<AdminFaqRes | null>(null);
  const [editingCategory, setEditingCategory] = useState<AdminFaqCategoryRes | null>(null);
  const [deleteCategoryTarget, setDeleteCategoryTarget] = useState<AdminFaqCategoryRes | null>(null);

  const getAdminFaqsZ = useGetAdminFaqs(faqParams);
  const createAdminFaqZ = useCreateAdminFaq();
  const updateAdminFaqZ = useUpdateAdminFaq();
  const deleteAdminFaqZ = useDeleteAdminFaq();

  const getAdminFaqCategoriesZ = useGetAdminFaqCategories(categoryParams);
  const createAdminFaqCategoryZ = useCreateAdminFaqCategory();
  const updateAdminFaqCategoryZ = useUpdateAdminFaqCategory();
  const deleteAdminFaqCategoriesZ = useDeleteAdminFaqCategories();

  // const categories = getAdminFaqCategoriesZ.data?.result.data ?? [];
  const faqs = getAdminFaqsZ.data?.result.data ?? [];
  const meta = getAdminFaqsZ.data?.result.meta;

  const columns = useMemo<CustomColumnDef<AdminFaqRes>[]>(() => [
    {
      accessorKey: "question",
      header: "Vraag",
      cell: (info) => info.row.original.question,
    },
    {
      accessorKey: "category_name",
      header: "Categorie",
      cell: (info) => info.row.original?.category?.name ?? "-",
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: (info) => (
        <KnowledgeBaseBadgeType type={info.row.original.type} />
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: (info) => (
        <KnowledgeBaseBadgeStatus status={info.row.original.status} />
      ),
    },
    {
      accessorKey: "created_at",
      header: "Aangemaakt",
      cell: (info) => formatIsoToDate(info.row.original.created_at),
    },
  ], []);

  const handleCreateEntry = () => {
    setEditingEntry(null);
    setEntryDialogOpen(true);
  };

  const handleEditEntry = (entry: AdminFaqRes) => {
    setEditingEntry(entry);
    setEntryDialogOpen(true);
  };

  const handleStoreEntry = async (data: AdminFaqReq, isUpdate: boolean) => {
    if (isUpdate && editingEntry) {
      const formData = new FormData();
      appendIfExists(formData, "_method", "patch");
      appendIfExists(formData, "question", data.question);
      appendIfExists(formData, "answer", data.answer);
      appendIfExists(formData, "type", data.type);
      appendIfExists(formData, "status", data.status);
      appendIfExists(formData, "category_id", typeof data.category_id === "string" ? data.category_id : data.category_id?.value);

      if (data.attachment && data.attachment instanceof File && data.type !== mapFaqType.text.value) {
        appendIfExists(formData, "attachment", data.attachment);
      }
      await updateAdminFaqZ.mutateAsync({ id: editingEntry.id, formData });
    } else {
      const formData = new FormData();
      appendIfExists(formData, "question", data.question);
      appendIfExists(formData, "answer", data.answer);
      appendIfExists(formData, "type", data.type);
      appendIfExists(formData, "status", data.status);
      appendIfExists(formData, "category_id", typeof data.category_id === "string" ? data.category_id : data.category_id?.value);

      console.log(data.attachment);

      if (data.attachment && data.attachment instanceof File && data.type !== mapFaqType.text.value) {
        appendIfExists(formData, "attachment", data.attachment);
      }
      await createAdminFaqZ.mutateAsync(formData);
    }
    setEntryDialogOpen(false);
  };

  const handleDeleteEntry = async (ids: AdminFaqRes[]) => {
    const entryIds = ids.map((id) => id.id).filter((id): id is string => typeof id === "string");
    try {
      await deleteAdminFaqZ.mutateAsync({ ids: entryIds, force: false });
      setEditingEntry(null);
    } catch (error) {
      throw new Error("Failed to delete entry: " + error);
    }
  };

  // Category
  const handleCreateCategory = () => {
    closeFaqCategoryCanvas();
    setEditingCategory(null);
    setCategoryDialogOpen(true);
  };

  const handleStoreCategory = async (data: AdminFaqCategoryReq) => {
    try {
      if (editingCategory) {
        const formData = new FormData();
        appendIfExists(formData, "_method", "put");
        appendIfExists(formData, "name", data.name);
        await updateAdminFaqCategoryZ.mutateAsync({ id: editingCategory.id, formData });
      } else {
        await createAdminFaqCategoryZ.mutateAsync(data);
      }
      setCategoryDialogOpen(false);
      setEditingCategory(null);
    } catch (error) {
      console.error("Categorie opslaan mislukt", error);
    }
  };

  const handleEditCategory = (category: AdminFaqCategoryRes) => {
    closeFaqCategoryCanvas();
    setEditingCategory(category);
    setCategoryDialogOpen(true);
  };

  const handleDeleteCategory = (category: AdminFaqCategoryRes) => {
    closeFaqCategoryCanvas();
    setDeleteCategoryTarget(category);
  };

  const handleDestroyCategory = async () => {
    if (!deleteCategoryTarget) return;
    try {
      await deleteAdminFaqCategoriesZ.mutateAsync({ ids: [deleteCategoryTarget.id] });
      setDeleteCategoryTarget(null);
    } catch (error) {
      console.error("Categorie verwijderen mislukt", error);
    }
  };

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setFaqParams(prev => ({ ...prev, ...changed })),
    [setFaqParams]
  );

  const statusFilterOptions = Object.entries(mapFaqStatus).map(
    ([value, { label }]) => ({ value, label })
  );

  const typeFilterOptions = Object.entries(mapFaqType).map(
    ([value, { label }]) => ({ value, label })
  );

  const closeFaqCategoryCanvas = () => {
    const instance = Offcanvas.getInstance("#adminFaqCategoryCanvas");
    instance?.hide();
  };

  const openFaqCategoryCanvas = () => {
    const instance = Offcanvas.getInstance("#adminFaqCategoryCanvas");
    instance?.show();
  };

  const categoryFilterOptions = useMemo(() => {
    return getAdminFaqCategoriesZ?.data?.result.data.map(category => ({
      value: category.name,
      label: category.name,
    })) ?? [];
  }, [getAdminFaqCategoriesZ]);


  useEffect(() => {
    if (!categoryDialogOpen) {
      setEditingCategory(null);
    }
  }, [categoryDialogOpen]);

  return (
    <Layout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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
            className="w-full md:w-auto"
            data-twe-offcanvas-toggle
            data-twe-target="#adminFaqCategoryCanvas"
            aria-controls="adminFaqCategoryCanvas"
            data-twe-ripple-init
            data-twe-ripple-color="light"
          >
            <FolderIcon className="mr-2 h-4 w-4" />
            Categorie
          </Button>
          <Button type="button" onClick={handleCreateEntry}
            className="w-full md:w-auto"

          >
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
        onEdit={handleEditEntry}
        onDelete={handleDeleteEntry}
        filterOptions={{
          status: {
            label: "Status",
            type: FilterType.SELECT,
            options: statusFilterOptions,
          },
          type: {
            label: "Type",
            type: FilterType.SELECT,
            options: typeFilterOptions,
          },
          category: {
            label: "Categorie",
            type: FilterType.SELECT,
            options: categoryFilterOptions,
          }
        }}
      />
      <KnowledgeBaseEntryDialog
        open={entryDialogOpen}
        onOpenChange={setEntryDialogOpen}
        onSubmit={handleStoreEntry}
        entryId={editingEntry?.id}
        isSubmitting={createAdminFaqZ.isPending || updateAdminFaqZ.isPending}
        initialValues={editingEntry ?? undefined}
      />

      <CategoryDialog
        open={categoryDialogOpen}
        onOpenChange={(prev) => {
          if (!prev) setEditingCategory(null);
          setCategoryDialogOpen(prev);
          openFaqCategoryCanvas();
        }}
        onSave={handleStoreCategory}
        category={editingCategory}
      />

      <AdminFaqCategoryCanvas
        handleCreateCategory={handleCreateCategory}
        handleEditCategory={handleEditCategory}
        handleDeleteCategory={handleDeleteCategory}
        getAdminFaqCategoryZ={getAdminFaqCategoriesZ}
        params={categoryParams}
        setParams={setCategoryParams}
      />

      <ConfirmDialog
        open={Boolean(deleteCategoryTarget)}
        onCancel={() => {
          setDeleteCategoryTarget(null);
          setCategoryDialogOpen(false);
          openFaqCategoryCanvas();
        }}
        onConfirm={handleDestroyCategory}
        loading={deleteAdminFaqCategoriesZ.isPending}
        title="Categorie verwijderen"
        description={deleteCategoryTarget ? `Weet je zeker dat je ${deleteCategoryTarget.name} wilt verwijderen?` : undefined}
      />
    </Layout>
  );
}
