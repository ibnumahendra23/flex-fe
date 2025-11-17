
import React, { useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, EllipsisVerticalIcon, NotepadTextIcon, PlusCircle, TrashIcon } from "lucide-react";
import { LeadNoteReq, LeadNoteRes } from "@/zustand/types/leadT";
import { Button } from "@/components/ui/button";
import { useCreateLeadNote, useDeleteLeadNote, useGetLeadNotes, useUpdateLeadNote } from "@/zustand/hooks/useLead";
import { FormProvider, useForm } from "react-hook-form";
import { appendIfExists } from "@/utils/dataTransform";
import { useParams } from "react-router-dom";
import { CreateLeadNoteDialog } from "../dialogs/CreateLeadNoteDialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { formatIsoToDate } from "@/utils/format";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export const LeadNote: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const methods = useForm<LeadNoteReq>({
    defaultValues: {
      notes: "",
    }
  });
  const refNote = useRef<HTMLDivElement>(null);

  const [params, setParams] = useState<ParamGlobal>(defaultParams);

  const getLeadNotesZ = useGetLeadNotes(id ?? "", params);
  const createLeadNoteZ = useCreateLeadNote();
  const updateLeadNoteZ = useUpdateLeadNote();
  const deleteLeadNoteZ = useDeleteLeadNote();

  const [selectedNote, setSelectedNote] = useState<LeadNoteRes | null>(null);
  const [modal, setModal] = useState({
    create: false,
    delete: false,
  })

  const notes = getLeadNotesZ.data?.result;

  const onSubmit = async (data: LeadNoteReq) => {
    try {
      const formData = new FormData();
      appendIfExists(formData, "notes", data.notes);

      await createLeadNoteZ.mutateAsync({
        id: id ?? "",
        formData
      });
      setModal(prev => ({ ...prev, create: false }));
      methods.reset();
    } catch (error) {
      console.error("Error creating lead note:", error);
    }
  };

  const handleEditNote = (note: LeadNoteRes) => {
    setSelectedNote(note);
    setModal(prev => ({ ...prev, create: true }));
  };

  const handleUpdateNote = async (data: LeadNoteReq) => {
    if (!selectedNote) return;

    try {
      const formData = new FormData();
      appendIfExists(formData, "notes", data.notes);

      await updateLeadNoteZ.mutateAsync({
        id: id ?? "",
        noteId: selectedNote.id,
        formData
      });
      setModal(prev => ({ ...prev, create: false }));
      methods.reset();
    } catch (error) {
      console.error("Error updating lead note:", error);
    }
  };

  const handleDeleteNote = async (note: LeadNoteRes) => {
    setModal(prev => ({ ...prev, delete: true }));
    setSelectedNote(note);
  };

  const handleDestroyNote = async (note: LeadNoteRes | null) => {
    if (!note) return;

    try {
      await deleteLeadNoteZ.mutateAsync({
        id: id ?? "",
        noteId: [note.id]
      });
      setModal(prev => ({ ...prev, delete: false }));
    } catch (error) {
      console.error("Error destroying lead note:", error);
    }
  };

  const handleMoreNote = () => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      per_page: prev.per_page ? prev.per_page + 5 : 5
    }));

    refNote.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <TooltipProvider>
      <Card className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <NotepadTextIcon className="h-5 w-5 text-primary" />
              Notities
            </CardTitle>
            <Button size="sm" onClick={() => setModal(prev => ({ ...prev, create: true }))}>
              <PlusCircle className="h-4 w-4 mr-2" />
              Nieuwe notitie
            </Button>
          </div>
        </CardHeader>

          <CardContent>
            <div
              ref={refNote}
              className="max-h-[180px] overflow-y-auto space-y-2">
              {notes && notes.data.length > 0 ? (
                notes.data.map((data) => (
                  <div
                    key={data.id}
                    className="bg-[#F9F8FF] p-2 rounded text-sm text-[#403E43] border-l-2 space-y-5 border-[#7E69AB]"
                  >
                    <div className="flex justify-between items-center gap-2">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <p className="truncate max-w-[calc(100%-3rem)]">{data.notes}</p>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">{data.notes}</p>
                        </TooltipContent>
                      </Tooltip>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <EllipsisVerticalIcon role="button" className="min-w-4 h-4 w-4 text-gray-500" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {/* TODO: If can edit */}
                          {/* <DropdownMenuItem
                              onClick={() => handleEditNote(data)}
                            >
                              <PencilIcon className="h-4 w-4 mr-2" />
                              <span className="text-sm">Bewerken</span>
                            </DropdownMenuItem> */}
                          <DropdownMenuItem
                            onClick={() => handleDeleteNote(data)}
                          >
                            <TrashIcon className="h-4 w-4 mr-2" />
                            <span className="text-sm">Verwijderen</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="flex justify-between items-center text-gray-500">
                      <span className="text-[11px]">{formatIsoToDate(data.created_at, "dd/mm/yyyy HH:mm")}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground text-center py-8">
                  Geen notities beschikbaar
                </div>
              )}

              {getLeadNotesZ.isSuccess && getLeadNotesZ.data.result.meta.last_page > 1 && (
                <div className="flex justify-center mt-2">
                  <Button type="button" onClick={handleMoreNote} variant="link" size="sm" className="">
                    Meer notities laden
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
      </Card>

      <FormProvider {...methods}>
        <CreateLeadNoteDialog
          isOpen={modal.create}
          onOpenChange={(open: boolean) => setModal(prev => ({ ...prev, create: open }))}
          onSubmit={onSubmit}
        />
      </FormProvider>


      <ConfirmDialog
        open={modal.delete}
        title="Notitie verwijderen"
        description="Weet je zeker dat je deze notitie wilt verwijderen?"
        onCancel={() => setModal((prev) => ({ ...prev, deleteNote: false }))}
        onConfirm={() => handleDestroyNote(selectedNote)}
      />
    </TooltipProvider>
  );
};
