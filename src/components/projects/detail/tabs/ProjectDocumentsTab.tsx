import React, { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FolderOpen, UploadCloud } from "lucide-react";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { useDeleteProjectDocuments, useGetProjectDocuments } from "@/zustand/hooks/useProject";
import { ProjectAttachmentType, ProjectDocumentRes } from "@/zustand/types/projectT";
import TableTanstack, { CustomColumnDef } from "@/components/ui/table-tanstack";
import { formatIsoToDate } from "@/utils/format";
import { ProjectDocumentUploadDialog } from "./ProjectDocumentUploadDialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const DOCUMENT_TABS: { label: string; value: ProjectAttachmentType }[] = [
  { label: "Offertes", value: "quote" },
  { label: "Werkovereenkomsten", value: "agreement" },
  { label: "Facturen", value: "invoice" },
];

interface ProjectDocumentsTabProps {
  projectId: string;
}

export const ProjectDocumentsTab: React.FC<ProjectDocumentsTabProps> = ({ projectId }) => {
  const [activeType, setActiveType] = useState<ProjectAttachmentType>("agreement");
  const [params, setParams] = useState<ParamGlobal>({ ...defaultParams, per_page: 10 });
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ProjectDocumentRes[]>([]);

  const documentsQuery = useGetProjectDocuments(projectId, params, activeType);
  const deleteDocumentMutation = useDeleteProjectDocuments(projectId);

  const documents = (documentsQuery.data?.result?.data ?? []) as ProjectDocumentRes[];
  const meta = documentsQuery.data?.result?.meta;

  const columns = useMemo<CustomColumnDef<ProjectDocumentRes>[]>(() => [
    {
      accessorKey: "name",
      header: "Bestand",
      cell: ({ row }) => (
        <a
          href={row.original.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          {row.original.name}
        </a>
      ),
    },
    {
      accessorKey: "type",
      header: "Categorie",
      cell: ({ row }) => {
        switch (row.original.type) {
          case "quote":
            return "Offerte";
          case "agreement":
            return "Werkovereenkomst";
          case "invoice":
            return "Factuur";
          default:
            return row.original.type;
        }
      },
    },
    {
      accessorKey: "created_at",
      header: "Geüpload op",
      cell: ({ row }) => (row.original.created_at ? formatIsoToDate(row.original.created_at) : "-"),
    },
  ], []);

  const handleParamsChange = useCallback(
    (changed: Partial<ParamGlobal>) => setParams((prev) => ({ ...prev, ...changed })),
    []
  );

  const handleDeleteRows = useCallback((rows: ProjectDocumentRes[]) => {
    if (!rows.length) return;
    setPendingDelete(rows);
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete.length) return;
    await deleteDocumentMutation.mutateAsync({ documentIds: pendingDelete.map((item) => item.id) });
    setPendingDelete([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
        <h2 className="text-xl font-semibold">Documenten</h2>
          <p className="text-sm text-muted-foreground">
            Beheer alle gekoppelde documenten per categorie
          </p>
        </div>
        <Button variant="outline" onClick={() => setIsUploadOpen(true)}>
          <UploadCloud className="h-4 w-4 mr-2" />
          Document uploaden
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {DOCUMENT_TABS.map((tab) => (
                      <Button
            key={tab.value}
            size="sm"
            variant={tab.value === activeType ? "default" : "outline"}
            onClick={() => {
              setActiveType(tab.value);
              setParams((prev) => ({ ...prev, page: 1 }));
            }}
          >
            <FolderOpen className="mr-2 h-4 w-4" />
            {tab.label}
                      </Button>
        ))}
                    </div>

      <TableTanstack
        columns={columns}
        data={documents}
        meta={meta}
        params={params}
        onParamsChange={handleParamsChange}
        isLoading={documentsQuery.isLoading}
        isLoadingAction={deleteDocumentMutation.isPending}
        onDelete={handleDeleteRows}
        />

        <ProjectDocumentUploadDialog
        open={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        projectId={projectId}
        defaultType={activeType}
      />

        <ConfirmDialog
        open={pendingDelete.length > 0}
        onCancel={() => setPendingDelete([])}
        onConfirm={handleConfirmDelete}
        title="Document verwijderen"
        description="Weet je zeker dat je de geselecteerde documenten wilt verwijderen?"
        loading={deleteDocumentMutation.isPending}
        />
      </div>
  );
};
