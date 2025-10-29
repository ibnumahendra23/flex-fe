import {
    AdminSupportCategory,
    AdminSupportMessageReq as BaseMessageReq,
    AdminSupportMessageRes as BaseMessageRes,
    AdminSupportPriority,
    AdminSupportStatus,
    AdminSupportTicketReq as BaseTicketReq,
    AdminSupportTicketRes as BaseTicketRes,
    AdminSupportTicketUpdateReq as BaseTicketUpdateReq,
    adminSupportCategoryOptions,
    adminSupportPriorityOptions,
    adminSupportStatusOptions,
    mapAdminSupportCategories,
    mapAdminSupportPriorities,
    mapAdminSupportStatus,
} from "./adminSupportT";

export type SupportTicketRes = BaseTicketRes;
export type SupportTicketReq = BaseTicketReq;
export type SupportTicketUpdateReq = BaseTicketUpdateReq;
export type SupportMessageRes = BaseMessageRes;
export type SupportMessageReq = BaseMessageReq;

export type SupportStatus = AdminSupportStatus;
export type SupportPriority = AdminSupportPriority;
export type SupportCategory = AdminSupportCategory;

export const mapSupportStatus = mapAdminSupportStatus;
export const mapSupportPriorities = mapAdminSupportPriorities;
export const mapSupportCategories = mapAdminSupportCategories;

export const supportStatusOptions = adminSupportStatusOptions;
export const supportPriorityOptions = adminSupportPriorityOptions;
export const supportCategoryOptions = adminSupportCategoryOptions;
