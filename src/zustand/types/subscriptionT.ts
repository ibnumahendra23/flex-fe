import { CompanyRes } from "./companyT";
import { StatusSubscriptionType } from "./profileT";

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
    items: SubscriptionItemRes[];
    created_at: string;
    updated_at: string;
};

export type AdminSubscriptionRes = {
    id: string;
    company: CompanyRes;
    company_name?: string;
    email?: string;
    plan_name?: string;
    status?: StatusSubscriptionType;
    period_start?: string | null;
    period_end?: string | null;
    next_billing_at?: string | null;
    created_at?: string;
    updated_at?: string;
};
