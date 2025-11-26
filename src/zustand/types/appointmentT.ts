// appointmentT.ts
import { AddressReq, AddressRes } from "./addressT";
import { LeadRes } from "./leadT";
import { TeamRes } from "./teamT";


export type AppointmentParams = {
    search?: string;
    type?: string;
    filters?: {
        date: [string, string]
    };
    date?: string;
    page?: number;
    per_page?: number;
    company_team_id?: string;
}

export type AppointmentReq = {
    leads: string | { value: string; label: string };
    dates?: {
        date: string;
        time?: string;
        company_agenda_id?: string | null;
        company_team_id?: string | null;
    }[]
    title: string;
    description: string;
    status: string;
    appointment_type: AppointmentType;
    assigned_user_id?: string;
    address: AddressReq;
    priority?: string;
    estimated_duration?: string;
    invoices?: string[];
};

export type AppointmentUpdateReq = {
    company_agenda_id?: string | null;
    company_team_id?: string | null;
    leads: string | { value: string; label: string };
    title: string;
    description: string;
    status?: string;
    appointment_type: AppointmentType;
    assigned_user_id?: string;
    address: AddressReq;
    priority?: string;
    date: string | Date;
    estimated_duration?: string;
    invoices?: string[];
};


export type AppointmentRes = {
    id: string;
    team_id: string;
    team_name: string;
    team_color: string;
    company_team_id?: string | null;
    slot_date: {
        date: string;
        slot_times: {
            time: AppointmentTimeRes;
            appointments: {
                id: string;
                title: string;
                description: string;
                status: AppointmentStatus;
                appointment_type: AppointmentType;
                created_at: string;
                updated_at: string;
                address: AddressRes | null;
            }
        }[];
    }[];
    team: TeamRes;
    created_at: string;
    updated_at: string;
};

export type AppointmentTeamRes = {
    id: string;
    company_team_id: string;
    title: string;
    description: string;
    date: string;
    created_at: string;
    updated_at: string;
    time: AppointmentTimeRes;
    lead: LeadRes[];
    team: TeamRes | null;
    address: AddressRes;
    status: AppointmentStatus;
    appointment_type: AppointmentType;
    priority?: string;
    estimated_duration?: string;
    assigned_user_id?: string | null;
}


export type AppointmentNoteReq = {
    note: string;
};

export type AppointmentNoteRes = {
    id: string;
    appointment_id: string;
    note: string;
    created_by: {
        id: string;
        name: string;
    }
    created_at: string;
    updated_at: string;
};

export type AssignedAppointmentRes = {
    id: string;
    date: string;
    title: string;
    description: string;
    time: AppointmentTimeRes;
    lead: LeadRes[];
    team: TeamRes | null;
    address: AddressRes;
    status: AppointmentStatus;
    appointment_type: AppointmentType;
    created_at: string;
    updated_at: string;
};

export type UnclassifiedAppointmentRes = {
    id: string;
    date: string;
    title: string;
    description: string;
    time: AppointmentTimeRes;
    lead: LeadRes[];
    team: TeamRes | null;
    address: AddressRes;
    status: AppointmentStatus;
    appointment_type: AppointmentType;
    created_at: string;
    updated_at: string;
};

export type AppointmentSlot = {
    date: string;
    slot_items: AppointmentSlotItem[];
};

export type AppointmentSlotItem = {
    time: string;
    count_appointment: number;
    available: number;
    appointments: AssignedAppointmentRes[];
};


export type AppointmentTimeRes = {
    id: string;
    company_id: string;
    title: string;
    start_time: string;
    end_time: string;
    sales_appointment: number;
    executor_appointment: number;
    created_at: string;
    updated_at: string;
};

export type AppointmentStatus =
    | "scheduled"
    | "completed"
    | "canceled"
    | "rescheduled"
    | "quote_request"
    | "warranty"
    | "new_assignment"
    | "extra_assignment";

export const appointmentStatusMap: Record<
    AppointmentStatus,
    {
        label: string;
        variant: "primary" | "secondary" | "warning" | "danger" | "success";
        value: AppointmentStatus;
    }
> = {
    scheduled: { label: "Gepland", variant: "primary", value: "scheduled" },
    completed: { label: "Voltooid", variant: "success", value: "completed" },
    canceled: { label: "Geannuleerd", variant: "danger", value: "canceled" },
    rescheduled: { label: "Verplaatst", variant: "warning", value: "rescheduled" },
    quote_request: { label: "Offerte aanvraag", variant: "secondary", value: "quote_request" },
    warranty: { label: "Garantie", variant: "secondary", value: "warranty" },
    new_assignment: { label: "Nieuwe opdracht", variant: "secondary", value: "new_assignment" },
    extra_assignment: { label: "Extra opdracht", variant: "secondary", value: "extra_assignment" },
};


export type AppointmentType =
    | "quotation"
    | "installation"
    | "warranty"
    | "credit";

export const appointmentTypeMap: Record<
    AppointmentType,
    {
        label: string;
        variant: "primary" | "secondary" | "warning" | "danger" | "success";
        icon: React.FC;
    }
> = {
    quotation: {
        label: "Offerte",
        variant: "primary",
        icon: () => '<span>📄</span>',
    },
    installation: {
        label: "Installatie",
        variant: "secondary",
        icon: () => '<span>🔧</span>',
    },
    warranty: {
        label: "Garantie",
        variant: "success",
        icon: () => '<span>🛡️</span>',
    },
    credit: {
        label: "Krediet",
        variant: "warning",
        icon: () => '<span>💳</span>',
    },
};
export type AppointmentDate = {
    id: string;
    appointment_id: string;
    company_team_id?: string | null;
    date: string;
    time: string;
    created_at: string;
    updated_at: string;
};

export type AppointmentTaskReq = {
    description: string;
    start_date: string;
    end_date: string;
    status: AppointmentTaskStatus;
};

export type AppointmentTaskRes = {
    id: string;
    appointment_id: string;
    company_team_id?: string | null;
    description: string;
    start_date: string;
    end_date: string;
    status: AppointmentTaskStatus;
    created_at: string;
    updated_at: string;
};

export type AppointmentTaskStatus =
    | "open"
    | "in_progress"
    | "completed"
    | "canceled";

export const appointmentTaskStatusMap: Record<
    AppointmentTaskStatus,
    {
        label: string;
        variant: "primary" | "secondary" | "warning" | "danger" | "success";
    }
> = {
    open: { label: "Open", variant: "primary" },
    in_progress: { label: "In uitvoering", variant: "secondary" },
    completed: { label: "Voltooid", variant: "success" },
    canceled: { label: "Geannuleerd", variant: "danger" },
};

export type AppointmentTeamDetailsRes = {
    id: string;
    name: string;
    type: AppointmentTeamType;
    environmentId?: string;
    color: string;
    members?: string[];
};


export type AppointmentTeamType =
    | "sales"
    | "installation"
    | "repair"
    | "maintenance";


export type AppointmentWorkEnvironmentRes = {
    id: string;
    name: string;
    region: string;
    color: string;
};

export type AppointmentScheduleSettingsRes = {
    salesMorningSlots: number;
    salesAfternoonSlots: number;
    salesEveningSlots: number;
    installationMorningSlots: number;
    installationAfternoonSlots: number;
    installationEveningSlots: number;
    defaultJobDuration: string;
};

export interface AppointmentBySlot {
    team_id: string;
    date: string;
    start_hour: number;
    end_hour: number;
    start_time: string;
    end_time: string;
    appointments: AppointmentSlotRes[];
}

export interface AppointmentSlotRes {
    id: string;
    title: string;
    description: string;
    status: AppointmentStatus;
    appointment_type: AppointmentType;
    created_at: string;
    updated_at: string;
    address: AddressRes | null;
}

export interface AppointmentRawSlot {
    team_id: string;
    slot_date: {
        date: string;
        slot_times: {
            time: {
                start_time: string; // "03:00:00"
                end_time: string;   // "04:00:00"
            };
            appointments: AppointmentSlotRes[];
        }[];
    }[];
}
