import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, AlertCircle } from "lucide-react";
import { ProjectNoteReq, ProjectNoteRes } from "@/zustand/types/projectT";
import { formatIsoToDate } from "@/utils/format";
import { defaultParams, Meta, ParamGlobal } from "@/zustand/types/apiT";
import { FormProvider, useForm } from "react-hook-form";
import { useCreateProjectNote, useGetProjectNotes } from "@/zustand/hooks/useProject";
import { NoteDialog } from "./NoteDialog";

const defaultProjectNotes: ProjectNoteReq = {
  notes: "",
  assign_to: "",
};

const defaultMeta: Meta = {
  current_page: 1,
  per_page: 10,
  first_page_url: "",
  last_page_url: "",
  total: 0,
  from: 0,
  to: 0,
  last_page: 1,
  next_page_url: "",
  prev_page_url: "",
};

interface ProjectNotesSectionProps {
  projectId: string;
}

export const ProjectNotesSection: React.FC<ProjectNotesSectionProps> = ({ projectId }) => {

  // Dialog create
  const [isNoteDialogOpen, setIsNoteDialogOpen] = useState(false);

  // Params untuk fetch (gunakan page untuk infinite)
  const [projectNotesParam, setProjectNotesParam] = useState<ParamGlobal>({
    ...defaultParams,
    page: 1,
    per_page: 10,
  });

  // Local aggregation untuk infinite
  const [notes, setNotes] = useState<ProjectNoteRes[]>([]);
  const [meta, setMeta] = useState<Meta>(defaultMeta);

  const formProjectNote = useForm<ProjectNoteReq>({ defaultValues: defaultProjectNotes });

  // Queries
  const getProjectNotesZ = useGetProjectNotes(projectId, projectNotesParam);
  const createProjectNoteZ = useCreateProjectNote(projectId);

  // Hitung hasMore dari meta
  const hasMore = useMemo(
    () => (meta?.current_page ?? 1) < (meta?.last_page ?? 1),
    [meta]
  );

  // Reset list saat project / filter berubah
  useEffect(() => {
    setNotes([]);
    setMeta(defaultMeta);
    setProjectNotesParam((p) => ({ ...p, page: 1 }));
  }, [projectId]);

  // Append data setiap fetch sukses
  useEffect(() => {
    if (getProjectNotesZ.isSuccess && getProjectNotesZ.data?.result) {
      const pageData = getProjectNotesZ.data.result.data ?? [];
      const pageMeta = getProjectNotesZ.data.result.meta ?? defaultMeta;

      setNotes((prev) => {
        // Hindari duplikasi jika page sama
        if (pageMeta.current_page === 1) return pageData;
        const seen = new Set(prev.map((n) => n.id));
        const merged = [...prev];
        for (const n of pageData) if (!seen.has(n.id)) merged.push(n);
        return merged;
      });
      setMeta(pageMeta);
    }
  }, [getProjectNotesZ.isSuccess, getProjectNotesZ.data]);

  // IntersectionObserver untuk trigger load more
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingMoreRef = useRef(false);

  const loadMore = useCallback(() => {
    if (loadingMoreRef.current) return;
    if (getProjectNotesZ.isFetching) return;
    if (!hasMore) return;

    loadingMoreRef.current = true;
    setProjectNotesParam((p) => ({ ...p, page: (p.page ?? 1) + 1 }));
  }, [getProjectNotesZ.isFetching, hasMore]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "200px 0px 200px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  // Tandai selesai loadMore saat fetch selesai
  useEffect(() => {
    if (!getProjectNotesZ.isFetching) {
      loadingMoreRef.current = false;
    }
  }, [getProjectNotesZ.isFetching]);

  // Handlers
  const handleCreateNote = () => setIsNoteDialogOpen(true);

  const handleStoreNote = async (data: ProjectNoteReq) => {
    const payload = {
      ...data,
      assign_to: typeof data.assign_to === "string" ? data.assign_to : data.assign_to?.value,
    };
    const created = await createProjectNoteZ.mutateAsync(payload);

    // Prepend secara optimistik (jika API mengembalikan resource terbaru; sesuaikan jika response beda)
    // Fallback: kalau API tidak return item created, bisa trigger refetch halaman 1.
    const newItem: ProjectNoteRes | undefined = created?.result ?? created;
    if (newItem) {
      setNotes((prev) => [newItem, ...prev]);
      setMeta((m) => ({ ...m, total: (m.total ?? 0) + 1, from: 1, to: (m.to ?? 0) + 1 }));
    } else {
      // fallback reload page 1
      setNotes([]);
      setMeta(defaultMeta);
      setProjectNotesParam((p) => ({ ...p, page: 1 }));
    }

    formProjectNote.reset(defaultProjectNotes);
    setIsNoteDialogOpen(false);
  };

  const initialLoading = getProjectNotesZ.isLoading && (projectNotesParam.page ?? 1) === 1;
  const isError = getProjectNotesZ.isError;

  return (
    <>
      <Card id="project-notes-section">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle>Openstaande notities</CardTitle>
            <CardDescription>
              Notities die aandacht vereisen{meta.total ? ` • ${meta.total} in totaal` : ""}
            </CardDescription>
          </div>
          <Button size="sm" onClick={handleCreateNote}>
            <Plus className="h-4 w-4 mr-2" />
            Notitie toevoegen
          </Button>
        </CardHeader>

        <CardContent>
          {/* Error state */}
          {isError && (
            <div className="flex items-center justify-between p-3 border rounded-md bg-red-50">
              <div className="flex items-center gap-2 text-red-700">
                <AlertCircle className="h-4 w-4" />
                <span>Kon notities niet laden.</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => getProjectNotesZ.refetch()}
              >
                Probeer opnieuw
              </Button>
            </div>
          )}

          {/* Initial skeleton */}
          {initialLoading && (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              ))}
            </div>
          )}

          {/* Empty */}
          {!initialLoading && notes.length === 0 && !isError && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="font-medium">Geen openstaande notities</p>
              <p className="text-sm">Voeg notities toe om het project te beheren</p>
              <div className="mt-4">
                <Button size="sm" onClick={handleCreateNote}>
                  <Plus className="h-4 w-4 mr-2" />
                  Notitie toevoegen
                </Button>
              </div>
            </div>
          )}

          {/* List */}
          {notes.length > 0 && (
            <div className="space-y-4">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="border rounded-md p-3 hover:bg-muted/40 transition"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground mb-1">
                    {note.created_at && <span>{formatIsoToDate(note.created_at)}</span>}
                    {note.created_by?.name && <span>• Door: {note.created_by.name}</span>}
                    {note.assign_to?.name && <span>• Toegewezen aan: {note.assign_to.name}</span>}
                  </div>
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">{note.notes}</div>
                </div>
              ))}

              {/* Loader / sentinel */}
              <div ref={sentinelRef} />

              {getProjectNotesZ.isFetching && hasMore && (
                <div className="mt-2">
                  <div className="h-3 w-24 bg-gray-200 rounded animate-pulse" />
                </div>
              )}

              {!hasMore && notes.length > 0 && (
                <div className="text-center text-xs text-muted-foreground py-2">
                  — Einde notities —
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Note Dialog */}
      <FormProvider {...formProjectNote}>
        <NoteDialog
          open={isNoteDialogOpen}
          onOpenChange={setIsNoteDialogOpen}
          handleStore={formProjectNote.handleSubmit(handleStoreNote)}
        />
      </FormProvider>
    </>
  );
};
