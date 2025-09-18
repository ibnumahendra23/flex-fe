import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatIsoToDate } from "@/utils/format";
import { useCreatePipelineNote, useDeletePipelineNote, useGetPipelineNotes } from "@/zustand/hooks/usePipeline";
import { Loader2, MapPin, Phone, Mail, Clock, Trash, NotebookPen } from "lucide-react";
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

  const notesQuery = useGetPipelineNotes(item?.id, { per_page: 20 });

  const currentStage = useMemo(
    () => stages.find((stage) => stage.id === item?.pipeline_card_id),
    [stages, item?.pipeline_card_id]
  );

  if (!item) {
    return null;
  }

  const lead = item.lead;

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
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!item?.id) return;
    await deleteNoteMutation.mutateAsync({ pipelineId: item.id, ids: [noteId] });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex flex-col gap-1">
            <span className="text-lg font-semibold">{lead?.name ?? "Onbekende lead"}</span>
            <span className="text-sm text-muted-foreground">
              Laatst bijgewerkt op {formatIsoToDate(item.updated_at)}
            </span>
          </DialogTitle>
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
              <Button variant="outline" size="sm" onClick={handleNavigateToLead}>
                Bekijk lead
              </Button>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">Contactgegevens</h3>
              <div className="space-y-2 text-sm">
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
              {lead?.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <span>
                    {[lead.address.street, lead.address.house_number, lead.address.house_number_addition]
                      .filter(Boolean)
                      .join(" ")}
                    {", "}
                    {[lead.address.postal_code, lead.address.city]
                      .filter(Boolean)
                      .join(" ")}
                  </span>
                </div>
              )}
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground">Meta</h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>Aangemaakt op {formatIsoToDate(item.created_at)}</span>
                </div>
                {item.warranty && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">Garantie</Badge>
                    <span>{item.warranty}</span>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-muted-foreground">Notities</h3>
              {(notesQuery.isFetching || createNoteMutation.isPending || deleteNoteMutation.isPending) && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>
            <div className="rounded-lg border bg-muted/20">
              <ScrollArea className="h-40">
                <div className="p-3 space-y-2">
                  {notesQuery.data?.result?.data?.length ? (
                    notesQuery.data.result.data.map((note) => (
                      <div key={note.id} className="rounded-md border bg-white p-3 text-sm space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {formatIsoToDate(note.created_at)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleDeleteNote(note.id)}
                          >
                            <Trash className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </div>
                        <p>{note.notes}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">Nog geen notities beschikbaar.</p>
                  )}
                </div>
              </ScrollArea>
              <div className="border-t p-3 space-y-2">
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
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};
