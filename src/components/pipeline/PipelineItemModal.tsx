import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatIsoToDate } from "@/utils/format";
import { useCreatePipelineNote, useDeletePipelineNote, useGetPipelineNotes } from "@/zustand/hooks/usePipeline";
import { Loader2, Phone, Mail, Trash, NotebookPen, UserIcon } from "lucide-react";
import { PipelineCardRes, PipelineRes } from "@/zustand/types/pipelineT";

interface PipelineItemModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: PipelineRes | null;
  stages: PipelineCardRes[];
  onStageChange: (stageId: string) => void;
}

export const PipelineItemModal = ({ open, onOpenChange, item, stages, onStageChange }: PipelineItemModalProps) => {
  const navigate = useNavigate();
  const [noteValue, setNoteValue] = useState("");

  const createNoteMutation = useCreatePipelineNote();
  const deleteNoteMutation = useDeletePipelineNote();

  const pipelineId = open ? item?.id : undefined;
  const notesQuery = useGetPipelineNotes(pipelineId, { per_page: 20 });

  const notesContainerRef = useRef<HTMLDivElement | null>(null);

  const currentStage = useMemo(
    () => stages.find((stage) => stage.id === item?.pipeline_card_id),
    [stages, item?.pipeline_card_id]
  );

  const sortedNotes = useMemo(() => {
    const notes = notesQuery.data?.result?.data ?? [];
    return [...notes].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [notesQuery.data?.result?.data]);

  if (!item) {
    return null;
  }

  const lead = item.moduleable;

  const handleNavigateToLead = () => {
    if (lead?.id) {
      navigate(`/lead/${lead.id}`);
    }
  };

  const handleStageChange = (stageId: string) => {
    onStageChange(stageId);
  };

  const handleAddNote = async () => {
    if (!noteValue.trim() || !item?.id) return;
    await createNoteMutation.mutateAsync({
      pipelineId: item.id,
      payload: {
        notes: noteValue.trim(),
      },
    });
    setNoteValue("");
    if (pipelineId) {
      await notesQuery.refetch();
      const container = notesContainerRef.current?.parentElement;
      if (container instanceof HTMLElement) {
        container.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!item?.id) return;
    await deleteNoteMutation.mutateAsync({ pipelineId: item.id, ids: [noteId] });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>
              Detailweergave
          </DialogTitle>
          <DialogDescription>
              Laatst bijgewerkt op {formatIsoToDate(item.updated_at)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <section className="rounded-lg border bg-muted/30 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary" className="flex items-center gap-1">
                <NotebookPen className="h-3.5 w-3.5" />
                {currentStage?.title ?? "Onbekende fase"}
              </Badge>
              <Select value={item.pipeline_card_id} onValueChange={handleStageChange}>
                <SelectTrigger className="w-56">
                  <SelectValue placeholder="Selecteer fase" />
                </SelectTrigger>
                <SelectContent>
                  {stages.map((stage) => (
                    <SelectItem key={stage.id} value={stage.id}>
                      {stage.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </section>

          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-muted-foreground">Contactgegevens</h3>
            <div className="space-y-1 text-sm">
              {lead?.name && (
                <div className="flex items-center gap-2">
                  <UserIcon className="h-4 w-4 text-muted-foreground" />
                  <span
                  onClick={handleNavigateToLead}
                  className="hover:underline cursor-pointer text-primary"
                  >{lead.name}</span>
                </div>
              )}
              {lead?.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{lead.email}</span>
                </div>
              )}
              {lead?.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{lead.phone}</span>
                </div>
              )}
            </div>
          </div>
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-muted-foreground">Notities</h3>
              {(notesQuery.isFetching || createNoteMutation.isPending || deleteNoteMutation.isPending) && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>
            <div className="rounded-lg border bg-muted/20">
              <ScrollArea className="h-40">
                <div ref={notesContainerRef} className="p-3 space-y-2">
                  {sortedNotes.length ? (
                    sortedNotes.map((note) => (
                      <div key={note.id} className="rounded-md border bg-white p-3 text-sm space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {formatIsoToDate(note.created_at)}
                          </span>
                          <Trash
                            role="button"
                            onClick={() => handleDeleteNote(note.id)}
                            className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500"
                          />
                        </div>
                        <p>{note.notes}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">Nog geen notities beschikbaar.</p>
                  )}
                </div>
              </ScrollArea>
            </div>
            <div className="space-y-2">
              <Textarea
                value={noteValue}
                onChange={(event) => setNoteValue(event.target.value)}
                placeholder="Plaats een nieuwe notitie..."
                rows={3}
              />
              <div className="flex justify-end">
                <Button size="sm" onClick={handleAddNote} disabled={!noteValue.trim()}>
                  Notitie opslaan
                </Button>
              </div>
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};
