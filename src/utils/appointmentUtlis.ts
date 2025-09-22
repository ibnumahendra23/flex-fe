import { AppointmentBySlot, AppointmentRawSlot } from "@/zustand/types/appointmentT";



export const mapAppointmentsFromBackend = (raw: AppointmentRawSlot[]): AppointmentBySlot[] => {
    const mapped: AppointmentBySlot[] = [];

    raw.forEach((team) => {
        team.slot_date.forEach((slotDate) => {
            slotDate.slot_times.forEach((slot) => {
                const startHour = parseInt(slot.time.start_time.split(":")[0]);
                const endHour = parseInt(slot.time.end_time.split(":")[0]);

                mapped.push({
                    team_id: team.team_id,
                    date: slotDate.date,
                    start_hour: startHour,
                    end_hour: endHour,
                    start_time: slot.time.start_time,
                    end_time: slot.time.end_time,
                    appointments: slot.appointments,
                });
            });
        });
    });

    return mapped;
};