import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LeadInfoCard } from "../LeadInfoCard";
import { AppointmentNoteReq, AppointmentNoteRes, AppointmentStatus, appointmentStatusMap, AppointmentTeamRes } from "@/zustand/types/appointmentT";
import { LeadNoteRes, LeadRes } from "@/zustand/types/leadT";
import { formatIsoToDate } from "@/utils/format";
import AppointmentStatusBadge from "@/components/appointments/components/AppointmentStatusBadge";
import { useCreateAppointmentNote, useDeleteAppointmentNote, useGetAppointmentNotes, useUpdateAppointmentNote } from "@/zustand/hooks/useAppointment";
import { FormProvider, useForm } from "react-hook-form";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { useRef, useState } from "react";
import { appendIfExists } from "@/utils/dataTransform";
import { CheckCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmployeePlanningDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointment: AppointmentTeamRes | null;
    handleOpenModalStatus: (status: AppointmentStatus) => void;
    handleEditNote: (note: AppointmentNoteRes) => void;
    handleDeleteNote: (note: AppointmentNoteRes) => void;
}

export function EmployeePlanningDetailDialog({
    open,
    onOpenChange,
    appointment,
    handleOpenModalStatus,
    handleEditNote,
    handleDeleteNote
}: EmployeePlanningDetailDialogProps) {
    const appointmentId = appointment?.id || "";
    const methods = useForm<AppointmentNoteReq>();
    const refNote = useRef<HTMLDivElement>(null);

    const [paramsNote, setParamsNote] = useState<ParamGlobal>(defaultParams);

    const getAppointmentNotesZ = useGetAppointmentNotes(appointmentId, paramsNote);
    const createAppointmentNoteZ = useCreateAppointmentNote();

    const onSubmit = async (data: AppointmentNoteReq) => {
        try {
            const formData = new FormData();
            appendIfExists(formData, "note", data.note);
            await createAppointmentNoteZ.mutateAsync({ id: appointmentId, formData });
            methods.reset();
        } catch (error) {
            console.error("Error creating appointment note:", error);
        }
    };

    const handleMoreNote = () => {
        setParamsNote((prev) => ({
            ...prev,
            page: 1,
            per_page: prev.per_page ? prev.per_page + 5 : 5
        }));

        refNote.current?.scrollIntoView({ behavior: "smooth" });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl">
                <DialogHeader>
                    <div className="flex justify-between gap-2">
                        <div className="flex flex-col">
                            <DialogTitle>
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-xl">
                                        {appointment?.title}
                                    </span>
                                    <AppointmentStatusBadge
                                        status={appointment?.status}
                                    />
                                </div>
                            </DialogTitle>
                            <p className="text-gray-600 mt-1">
                                {appointment && formatIsoToDate(appointment.date)} • {appointment?.time.start_time} - {appointment?.time.end_time}
                            </p>
                        </div>
                        {appointment?.status === Object.keys(appointmentStatusMap)[0] && (
                            <div className="flex items-center gap-2">
                                <Button onClick={() => handleOpenModalStatus('completed')}>
                                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                                    Compleet
                                </Button>

                                <Button onClick={() => handleOpenModalStatus('canceled')} variant="destructive">
                                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                                    Annuleren
                                </Button>
                            </div>
                        )}
                    </div>
                </DialogHeader>

                <FormProvider {...methods}>
                    <form onSubmit={methods.handleSubmit(onSubmit)}>
                        {appointment?.lead && appointment.lead.map((lead: LeadRes) => (
                            <div className="mt-4">
                                <LeadInfoCard
                                    lead={lead}
                                    historyEntries={[
                                        {
                                            type: "Bezichtiging",
                                            description: "Eerste bezichtiging voltooid",
                                            date: "21 April 2025"
                                        },
                                        {
                                            type: "Contact",
                                            description: "Telefonisch contact gehad over offerte",
                                            date: "20 April 2025"
                                        }
                                    ]}
                                    notes={getAppointmentNotesZ.isSuccess ? getAppointmentNotesZ.data.result.data : []}
                                    isRescheduled={appointment.status === "rescheduled"}
                                    rescheduleReason="Klant was niet beschikbaar op de oorspronkelijke datum"
                                    showMapButton={true}
                                    description={appointment.description}
                                    wozValue={780000}
                                    handleEditNote={handleEditNote}
                                    handleDeleteNote={handleDeleteNote}
                                    handleMoreNote={handleMoreNote}
                                    refNote={refNote}
                                    hasMoreNote={getAppointmentNotesZ.isSuccess && getAppointmentNotesZ.data.result.meta.last_page > 1}
                                />
                            </div>
                        ))}
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}