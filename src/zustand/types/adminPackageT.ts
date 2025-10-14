export type AdminPackageItemRes = {
    id: string;
    package_id: string;
    stripe_price_id?: string;
    stripe_product_id?: string;
    unit_amount: number | string;
    trial_period?: number;
    currency?: string;
    interval?: string;
    discount_amount?: number | string;
    discount_valid_at?: number | string | null;
    created_at: string;
    updated_at: string;
};

export type AdminPackageRes = {
    id: string;
    name: string;
    items: AdminPackageItemRes[];
    created_at: string;
    updated_at: string;
};

export type AdminPackageFeatureRes = {
    id: string;
    name: string;
    description?: string | null;
    category?: string | null;
    active?: boolean;
    created_at: string;
    updated_at: string;
};

export type AdminPackageFeatureCategoryRes = {
    id: string;
    name: string;
    description?: string | null;
    created_at: string;
    updated_at: string;
};

export type AdminPackageUpdateReq = {
    packages: Array<{
        package_id: string;
        items: Array<{
            item_id: string;
            data: {
                unit_amount?: number;
                trial_period?: number;
                discount_amount?: number;
                discount_valid_at?: number | null;
            };
        }>;
    }>;
};

export type AdminPackageFeatureStatusReq = {
    package_id: string;
    feature_id: string;
    active: boolean | number;
};

export type AdminPackageForm = {
    packages: Array<{
        package_id: string;
        name: string;
        items: Array<{
            item_id: string;
            interval: IntervalPackage;
            currency: string;
            data: {
                unit_amount: number;
                trial_period: number;
                discount_amount: number;
                discount_valid_at: number | null;
            };
        }>;
    }>;
};

export type IntervalPackage = 'month' | 'year';