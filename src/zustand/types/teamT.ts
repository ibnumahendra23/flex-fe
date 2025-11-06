import { ProfileRes } from "./profileT";

export type TeamReq = {
    name: string;
    description: string;
    color: string;
    type: string;
}

export type TeamRes = {
    id: string;
    name: string;
    description: string;
    color: string;
    type: TeamType;
    created_at: string;
    updated_at: string;
    company_users: TeamCompanyUserRes[];
}


export type TeamMemberReq = {
    // company_user_id: string | {
    //     value: string;
    //     label: string;
    // }
    company_user_id: string;
    company_team_id: string;
}

export type TeamType = "sales" | "executive";

export enum TeamTypeEnum {
    SALES = "sales",
    EXECUTIVE = "executive",
}

export type TeamCompanyUserRes = {
    id: string;
    company_user_id: string;
    company_team_id: string;
    created_at: string;
    updated_at: string;
    name: string;
    email: string;
    company_team_user_id: string;
}