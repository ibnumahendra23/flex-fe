import { PaymentMethod, } from "@stripe/stripe-js";
import { AccCode } from "./authT";
import { RoleRes, RoleType } from "./roleT";
import { SubscriptionRes } from "./subscriptionT";

export type PermissionAction = "create" | "read" | "update" | "delete";
export type PermissionLeaf = Record<PermissionAction, boolean>;
export type PermissionTree = {
    [key: string]: PermissionTree | PermissionLeaf;
};

export type ProfileReq = {
    name: string;
    email: string;
    phone: string;
};

export type ProfileRes = {
    id: string;
    name: string;
    email: string;
    phone: string;
    has_verified_email: boolean;
    has_payment_method: boolean;
    default_payment_method: PaymentMethod;
    payments_method: PaymentMethod[];
    address: ProfileAddressRes;
    status_subscription: StatusSubscriptionType;
    subscription: SubscriptionRes | null;
    role: RoleRes;
    acc: AccCode;
    created_at: string;
    updated_at: string;
}

export type ProfileAddressReq = {
    street: string;
    postal_code: { label: string; value: string };
    house_number: string;
    house_number_addition?: string;
    city: string;
    province?: string;
}

export type ProfileAddressRes = {
    street: string;
    postal_code: string;
    house_number: string;
    house_number_addition?: string;
    city: string;
    province?: string;
    created_at: string;
    updated_at: string;
}

export type StatusSubscriptionType = 'trialing' | 'active' | 'canceled' | 'incomplete' | 'past_due' | 'unpaid';

export enum StatusSubscriptionEnum {
    TRIALING = 'trialing',
    ACTIVE = 'active',
    CANCELED = 'canceled',
    INCOMPLETE = 'incomplete',
}

export type ProfilePermissionRes = {
    role: RoleType
    permissions: PermissionTree;
}
