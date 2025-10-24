import { PackageRes } from "./stripeT";

export type SubscriptionItemRes = {
    id: string;
    stripe_price_id: string;
    stripe_product_id: string;
    unit_amount: string;
    trial_period: number;
    currency: string;
    interval: "month" | "year" | string;
    discount_amount: string;
    discount_valid_at: string | null;
    created_at: string;
    updated_at: string;
};

export type SubscriptionRes = {
    id: string;
    name: string;
    description: string | null;
    stripe_price: string;
    items: SubscriptionItemRes[];
    created_at: string;
    updated_at: string;
};

export type AdminSubscriptionRes = {
    id: string;
    stripe_id?: string;
    stripe_status?: StripeStatus;
    trial_ends_at?: string | null;
    created_at: string;
    updated_at: string;
    company: {
        id: string;
        name: string;
        email: string;
        users: {
            id: string;
            name: string;
            email: string;
        }[];
    };
    package: SubscriptionPackageRes | null;
};

export type SubscriptionPackageRes = {
    id: string;
    package_id?: string;
    stripe_price_id?: string;
    stripe_product_id?: string;
    unit_amount?: number;
    trial_period?: number;
    currency?: string;
    interval?: string;
    discount_amount?: number;
    discount_valid_at?: string | null;
    created_at?: string;
    updated_at?: string;
    package?: {
        id: string;
        stripe_product_id: string;
        name: string;
        description?: string | null;
        created_at: string;
        updated_at: string;
    };
}


export type StripeStatus = "trialing" | "active" | "canceled" | "incomplete" | "incomplete_expired" | "past_due" | "unpaid" | "paused";

export const mapSubscriptionStatus: Record<StripeStatus, {
    label: string;
    variant: "primary" | "secondary" | "warning" | "danger" | "success";
    value: StripeStatus;
}> = {
    trialing: {
        label: "Proefperiode",
        variant: "warning",
        value: "trialing",
    },
    active: {
        label: "Actief",
        variant: "success",
        value: "active",
    },
    canceled: {
        label: "Geannuleerd",
        variant: "danger",
        value: "canceled",
    },
    incomplete: {
        label: "Onvolledig",
        variant: "warning",
        value: "incomplete",
    },
    incomplete_expired: {
        label: "Verlopen",
        variant: "danger",
        value: "incomplete_expired",
    },
    past_due: {
        label: "Achterstallig",
        variant: "warning",
        value: "past_due",
    },
    unpaid: {
        label: "Onbetaald",
        variant: "danger",
        value: "unpaid",
    },
    paused: {
        label: "Gepauzeerd",
        variant: "secondary",
        value: "paused",
    },
};