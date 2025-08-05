import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LeadInfoCard } from "../LeadInfoCard";
import { AppointmentNoteReq, AppointmentRes } from "@/zustand/types/appointmentT";
import { LeadRes } from "@/zustand/types/leadT";
import { formatIsoToDate } from "@/utils/format";
import AppointmentStatusBadge from "@/components/appointments/components/AppointmentStatusBadge";
import { useCreateAppointmentNote, useGetAppointmentNotes } from "@/zustand/hooks/useAppointment";
import { FormProvider, useForm } from "react-hook-form";
import { defaultParams, ParamGlobal } from "@/zustand/types/apiT";
import { useState } from "react";
import { appendIfExists } from "@/utils/dataTransform";

interface EmployeePlanningDetailDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    appointment: AppointmentRes | null;
}

export function EmployeePlanningDetailDialog({
    open,
    onOpenChange,
    appointment,
}: EmployeePlanningDetailDialogProps) {
    // It should return the JSX for the dialog.
    const appointmentId = appointment?.id || "";
    const methods = useForm<AppointmentNoteReq>();

    const [paramsNote, setParamsNote] = useState<ParamGlobal>(defaultParams);

    const getAppointmentNotes = useGetAppointmentNotes(appointmentId, paramsNote);
    const createAppointmentNote = useCreateAppointmentNote();

    const onSubmit = async (data: AppointmentNoteReq) => {
        const formData = new FormData();
        appendIfExists(formData, "note", data.note);
        await createAppointmentNote.mutateAsync({ appointmentId, formData });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl overflow-y-auto max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold">
                        <div className="flex items-center gap-2">
                            {appointment?.title}
                            <AppointmentStatusBadge
                                status={appointment?.status}
                            />
                        </div>
                    </DialogTitle>
                    <p className="text-gray-600 mt-1">
                        {appointment && formatIsoToDate(appointment.date)} • {appointment?.time.start_time} - {appointment?.time.end_time}
                    </p>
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
                                    notes={getAppointmentNotes.isSuccess ? getAppointmentNotes.data.result.data : []}
                                    isRescheduled={appointment.status === "rescheduled"}
                                    rescheduleReason="Klant was niet beschikbaar op de oorspronkelijke datum"
                                    showMapButton={true}
                                    description={appointment.description}
                                    wozValue={780000}
                                />
                            </div>
                        ))}
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
}